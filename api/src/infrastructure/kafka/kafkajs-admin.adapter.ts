import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { Admin, Kafka, logLevel } from 'kafkajs';
import {
  KafkaTopicDescription,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';
import { KafkaAdmin } from '../../domain/messaging/ports/kafka-admin.port';
import { KAFKA_TOPIC_SETTINGS } from '../config/messaging.config';

/**
 * Token con el que el módulo provee la configuración de conexión de Kafka.
 * Al ser una interfaz no existe en runtime, por eso se inyecta mediante token.
 */
export const KAFKA_CONNECTION_OPTIONS = 'KAFKA_CONNECTION_OPTIONS';

export interface KafkaConnectionOptions {
  readonly clientId: string;
  readonly brokers: string[];
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
}

interface KafkaTopicMetadata {
  readonly name: string;
  readonly partitions: ReadonlyArray<{
    readonly partitionId: number;
    readonly replicas?: number[];
    readonly isr?: number[];
  }>;
}

// Adaptador administrativo de Kafka: consulta y crea topics usando kafkajs.
// Las credenciales y brokers llegan por configuración; el adaptador no conoce el dominio HTTP.
@Injectable()
export class KafkaJsAdminAdapter implements KafkaAdmin {
  private readonly logger = new Logger(KafkaJsAdminAdapter.name);

  constructor(
    @Inject(KAFKA_CONNECTION_OPTIONS)
    private readonly connection: KafkaConnectionOptions,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    private readonly configuredTopic?: KafkaTopicSettings,
  ) {}

  async describeTopic(topic: string): Promise<KafkaTopicDescription | null> {
    const requestedTopic = this.resolveTopic(topic);

    try {
      return await this.withAdmin(async (admin) => {
        const metadata = (await admin.describeTopics([requestedTopic])) as KafkaTopicMetadata[];
        const topicMetadata = metadata.find((entry) => entry.name === requestedTopic) ?? metadata[0];

        if (!topicMetadata || topicMetadata.partitions.length === 0) {
          return this.missingTopic(requestedTopic);
        }

        const partitionIds = topicMetadata.partitions
          .map((partition) => partition.partitionId)
          .sort((left, right) => left - right);

        const replicationFactor = topicMetadata.partitions.reduce((current, partition) => {
          const replicas = partition.replicas?.length ?? partition.isr?.length ?? 0;
          return Math.max(current, replicas);
        }, 0);

        return {
          topic: topicMetadata.name,
          exists: true,
          partitions: partitionIds.length,
          replicationFactor,
          partitionIds,
        };
      });
    } catch (error) {
      if (this.isMissingTopicError(error)) {
        return this.missingTopic(requestedTopic);
      }

      const message = this.errorMessage(error);
      this.logger.warn(`Kafka metadata query failed for topic "${requestedTopic}": ${message}`);
      throw new Error(`No fue posible consultar el topic "${requestedTopic}" en Kafka: ${message}`, {
        cause: error,
      });
    }
  }

  async createTopic(settings: KafkaTopicSettings): Promise<void> {
    this.assertValidSettings(settings);

    try {
      await this.withAdmin(async (admin) => {
        const created = await admin.createTopics({
          waitForLeaders: true,
          topics: [
            {
              topic: settings.topic,
              numPartitions: settings.partitions,
              replicationFactor: settings.replicationFactor,
            },
          ],
        });

        if (!created) {
          this.logger.debug(
            `Kafka reported that topic "${settings.topic}" already existed; no changes were applied`,
          );
        }
      });
    } catch (error) {
      if (this.isTopicAlreadyExistsError(error)) {
        this.logger.debug(`Kafka topic "${settings.topic}" was created concurrently`);
        return;
      }

      const message = this.errorMessage(error);
      this.logger.error(`Kafka topic creation failed for "${settings.topic}": ${message}`);
      throw new Error(`No fue posible crear el topic "${settings.topic}" en Kafka: ${message}`, {
        cause: error,
      });
    }
  }

  private async withAdmin<T>(operation: (admin: Admin) => Promise<T>): Promise<T> {
    const admin = this.createAdminClient();

    try {
      await admin.connect();
      return await operation(admin);
    } finally {
      try {
        await admin.disconnect();
      } catch (error) {
        this.logger.warn(`Kafka admin client disconnect failed: ${this.errorMessage(error)}`);
      }
    }
  }

  private createAdminClient(): Admin {
    if (!this.connection || !Array.isArray(this.connection.brokers) || this.connection.brokers.length === 0) {
      throw new Error('La configuración de Kafka no contiene brokers para el cliente administrativo');
    }

    const baseClientId = this.connection.clientId?.trim() || 'order-events-api';
    const kafka = new Kafka({
      clientId: `${baseClientId}-admin`.slice(0, 240),
      brokers: [...this.connection.brokers],
      connectionTimeout: this.connection.connectionTimeoutMs,
      requestTimeout: this.connection.requestTimeoutMs,
      enforceRequestTimeout: true,
      allowAutoTopicCreation: false,
      retry: { retries: 0 },
      logLevel: logLevel.NOTHING,
    });

    return kafka.admin();
  }

  private resolveTopic(topic: string): string {
    const requested = typeof topic === 'string' ? topic.trim() : '';
    const resolved = requested || this.configuredTopic?.topic?.trim();

    if (!resolved) {
      throw new Error('El nombre del topic Kafka es obligatorio para consultar su metadata');
    }

    return resolved;
  }

  private assertValidSettings(settings: KafkaTopicSettings): void {
    if (!settings || typeof settings.topic !== 'string' || settings.topic.trim().length === 0) {
      throw new Error('El nombre del topic Kafka es obligatorio para crearlo');
    }
    if (!Number.isSafeInteger(settings.partitions) || settings.partitions < 1) {
      throw new Error(`La cantidad de particiones para "${settings.topic}" debe ser un entero positivo`);
    }
    if (!Number.isSafeInteger(settings.replicationFactor) || settings.replicationFactor < 1) {
      throw new Error(`El factor de replicación para "${settings.topic}" debe ser un entero positivo`);
    }
  }

  private missingTopic(topic: string): KafkaTopicDescription {
    return {
      topic,
      exists: false,
      partitions: 0,
      replicationFactor: 0,
      partitionIds: [],
    };
  }

  private isMissingTopicError(error: unknown): boolean {
    if (this.matchesProtocolError(error, 3, 'UNKNOWN_TOPIC_OR_PARTITION')) {
      return true;
    }

    const message = this.errorMessage(error);
    return (
      /UNKNOWN_TOPIC_OR_PARTITION/i.test(message) ||
      /unknown topic/i.test(message) ||
      /topic[\s\S]*(?:does not exist|not found)/i.test(message)
    );
  }

  private isTopicAlreadyExistsError(error: unknown): boolean {
    if (this.matchesProtocolError(error, 36, 'TOPIC_ALREADY_EXISTS')) {
      return true;
    }

    return /TOPIC_ALREADY_EXISTS/i.test(this.errorMessage(error));
  }

  private matchesProtocolError(error: unknown, code: number, type: string): boolean {
    if (!error || typeof error !== 'object') {
      return false;
    }

    const candidate = error as { code?: unknown; type?: unknown };
    return candidate.code === code || candidate.type === code || candidate.type === type;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}