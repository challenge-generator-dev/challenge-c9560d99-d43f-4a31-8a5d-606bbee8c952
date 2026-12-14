import { Logger } from '@nestjs/common';
import {
  Consumer,
  EachMessagePayload,
  Kafka as KafkaJsClient,
  Producer,
  RecordMetadata,
} from 'kafkajs';
import {
  KafkaConnectionSettings,
  KafkaConsumerSettings,
  KafkaPublishSettings,
} from '../../domain/messaging/models/kafka-settings.models';

export interface KafkaProducerRecord {
  topic: string;
  key: string;
  value: string;
  headers?: Record<string, string>;
}

export interface KafkaProducerSendResult {
  topic: string;
  partition: number;
  offset: string;
  errorCode?: number;
  timestamp?: string;
}

export interface KafkaConsumedMessage {
  topic: string;
  partition: number;
  offset: string;
  key: string | null;
  value: string;
  headers: Record<string, string>;
  timestamp: string;
}

export type KafkaConsumedMessageHandler = (
  message: KafkaConsumedMessage,
) => void | Promise<void>;

export interface KafkaProducerOperations {
  send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult>;
}

export interface KafkaConsumerOperations {
  subscribe(topics: string | readonly string[], fromBeginning?: boolean): Promise<void>;
  run(handler: KafkaConsumedMessageHandler): Promise<void>;
  commitOffset(topic: string, partition: number, offset: string): Promise<void>;
  stop(): Promise<void>;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function errorStack(error: unknown): string | undefined {
  return error instanceof Error ? error.stack : undefined;
}

// Productor Kafka: encapsula la conexión y la publicación con acuse del broker.
export class KafkaProducer implements KafkaProducerOperations {
  private readonly logger = new Logger(KafkaProducer.name);
  private readonly client: KafkaJsClient;
  private producer?: Producer;
  private connectPromise?: Promise<void>;
  private connected = false;
  private closed = false;

  constructor(
    private readonly connection: KafkaConnectionSettings,
    private readonly settings: KafkaPublishSettings,
  ) {
    this.client = new KafkaJsClient({
      clientId: connection.clientId,
      brokers: connection.brokers,
      connectionTimeout: connection.connectionTimeoutMs,
      requestTimeout: connection.requestTimeoutMs,
    });
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.closed = false;
    const producer = this.getOrCreateProducer();
    this.connectPromise = producer
      .connect()
      .then(() => {
        this.connected = true;
        this.logger.log(
          `Productor Kafka conectado a ${this.connection.brokers.join(',')} con acks=${this.settings.acks}.`,
        );
      })
      .catch((error: unknown) => {
        this.connected = false;
        this.connectPromise = undefined;
        this.logger.error(
          `No fue posible conectar el productor Kafka: ${errorMessage(error)}`,
          errorStack(error),
        );
        throw error;
      });

    return this.connectPromise;
  }

  async send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult> {
    if (this.closed) {
      throw new Error('El productor Kafka está cerrado y no puede publicar nuevos eventos.');
    }

    try {
      await this.connect();
      const producer = this.producer;
      if (!producer) {
        throw new Error('El productor Kafka no quedó inicializado después de conectar.');
      }

      const metadata = await producer.send({
        topic: record.topic,
        acks: this.settings.acks,
        timeout: this.settings.timeoutMs,
        messages: [
          {
            key: record.key,
            value: record.value,
            ...(record.headers ? { headers: record.headers } : {}),
          },
        ],
      });

      const result = this.mapMetadata(metadata[0], record.topic);
      if (result.errorCode && result.errorCode !== 0) {
        throw new Error(
          `Kafka rechazó la publicación en ${result.topic}[${result.partition}] con código ${result.errorCode}.`,
        );
      }
      return result;
    } catch (error) {
      this.logger.error(
        `Falló la publicación Kafka con clave ${record.key}: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  async disconnect(): Promise<void> {
    this.closed = true;
    const producer = this.producer;
    if (!producer) {
      return;
    }

    if (this.connectPromise) {
      await this.connectPromise.catch(() => undefined);
    }

    try {
      await producer.disconnect();
      this.logger.log('Productor Kafka desconectado limpiamente.');
    } catch (error) {
      this.logger.warn(`Error al desconectar el productor Kafka: ${errorMessage(error)}`);
    } finally {
      this.connected = false;
      this.connectPromise = undefined;
      this.producer = undefined;
    }
  }

  private getOrCreateProducer(): Producer {
    if (!this.producer) {
      this.producer = this.client.producer({
        idempotent: this.settings.idempotent,
        allowAutoTopicCreation: false,
      });
    }
    return this.producer;
  }

  private mapMetadata(
    metadata: RecordMetadata | undefined,
    fallbackTopic: string,
  ): KafkaProducerSendResult {
    return {
      topic: metadata?.topicName ?? fallbackTopic,
      partition: metadata?.partition ?? -1,
      offset: metadata?.baseOffset ?? '-1',
      ...(typeof metadata?.errorCode === 'number' ? { errorCode: metadata.errorCode } : {}),
      ...(metadata?.logAppendTime ? { timestamp: metadata.logAppendTime } : {}),
    };
  }
}

// Consumidor Kafka: gestiona conexión, suscripción y confirmación manual de offsets.
// La lógica de suscripción de eventos en vivo vive en LiveOrderEventFeed (application).
export class KafkaConsumerClient implements KafkaConsumerOperations {
  private readonly logger = new Logger(KafkaConsumerClient.name);
  private readonly client: KafkaJsClient;
  private readonly consumer: Consumer;
  private connectPromise?: Promise<void>;
  private connected = false;
  private running = false;

  constructor(
    private readonly connection: KafkaConnectionSettings,
    private readonly settings: KafkaConsumerSettings,
  ) {
    this.client = new KafkaJsClient({
      clientId: connection.clientId,
      brokers: connection.brokers,
      connectionTimeout: connection.connectionTimeoutMs,
      requestTimeout: connection.requestTimeoutMs,
    });
    this.consumer = this.client.consumer({
      groupId: settings.groupId,
      sessionTimeout: settings.sessionTimeoutMs,
      heartbeatInterval: settings.heartbeatIntervalMs,
      allowAutoTopicCreation: false,
      ...(settings.groupInstanceId ? { groupInstanceId: settings.groupInstanceId } : {}),
    });
  }

  get groupId(): string {
    return this.settings.groupId;
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.connectPromise = this.consumer
      .connect()
      .then(() => {
        this.connected = true;
        this.logger.log(
          `Consumidor Kafka conectado con grupo ${this.settings.groupId} e instancia ${this.settings.instanceId}.`,
        );
      })
      .catch((error: unknown) => {
        this.connected = false;
        this.connectPromise = undefined;
        this.logger.error(
          `No fue posible conectar el consumidor Kafka: ${errorMessage(error)}`,
          errorStack(error),
        );
        throw error;
      });

    return this.connectPromise;
  }

  async subscribe(
    topics: string | readonly string[],
    fromBeginning: boolean = this.settings.fromBeginning,
  ): Promise<void> {
    const topicList = typeof topics === 'string' ? [topics] : [...topics];
    if (topicList.length === 0 || topicList.some((topic) => topic.trim().length === 0)) {
      throw new Error('La suscripción Kafka requiere al menos un topic válido.');
    }

    await this.connect();
    try {
      await this.consumer.subscribe({ topics: topicList, fromBeginning });
      this.logger.log(
        `Consumidor suscrito a ${topicList.join(', ')} con fromBeginning=${fromBeginning}.`,
      );
    } catch (error) {
      this.logger.error(
        `Falló la suscripción a ${topicList.join(', ')}: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  async run(handler: KafkaConsumedMessageHandler): Promise<void> {
    await this.connect();
    try {
      await this.consumer.run({
        autoCommit: false,
        eachMessage: async (payload: EachMessagePayload) => {
          const consumed = this.mapMessage(payload);
          await handler(consumed);
          await this.commitOffset(consumed.topic, consumed.partition, consumed.offset);
        },
      });
      this.running = true;
      this.logger.log('Consumidor Kafka en ejecución con autoCommit deshabilitado.');
    } catch (error) {
      this.running = false;
      this.logger.error(
        `Falló la ejecución del consumidor Kafka: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  async commitOffset(topic: string, partition: number, offset: string): Promise<void> {
    const numericOffset = Number(offset);
    if (!Number.isSafeInteger(numericOffset) || numericOffset < 0) {
      throw new Error(`Offset Kafka inválido para confirmación manual: "${offset}".`);
    }
    if (!Number.isSafeInteger(partition) || partition < 0) {
      throw new Error(`Partición Kafka inválida para confirmación manual: ${partition}.`);
    }

    await this.connect();
    try {
      await this.consumer.commitOffsets([
        {
          topic,
          partition,
          offset: (numericOffset + 1).toString(),
        },
      ]);
    } catch (error) {
      this.logger.error(
        `No fue posible confirmar ${topic}[${partition}]@${offset}: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  isRunning(): boolean {
    return this.running;
  }

  async stop(): Promise<void> {
    if (!this.connected && !this.running) {
      return;
    }

    try {
      await this.consumer.stop();
      this.logger.log(`Consumidor Kafka del grupo ${this.settings.groupId} detenido.`);
    } catch (error) {
      this.logger.warn(`Error al detener el consumidor Kafka: ${errorMessage(error)}`);
    } finally {
      this.running = false;
    }

    try {
      await this.consumer.disconnect();
    } catch (error) {
      this.logger.warn(`Error al desconectar el consumidor Kafka: ${errorMessage(error)}`);
    } finally {
      this.connected = false;
      this.connectPromise = undefined;
    }
  }

  private mapMessage(payload: EachMessagePayload): KafkaConsumedMessage {
    const { topic, partition, message } = payload;
    return {
      topic,
      partition,
      offset: message.offset,
      key: message.key ? message.key.toString('utf8') : null,
      value: message.value ? message.value.toString('utf8') : '',
      headers: this.mapHeaders(message.headers),
      timestamp: message.timestamp,
    };
  }

  private mapHeaders(headers: EachMessagePayload['message']['headers']): Record<string, string> {
    const mapped: Record<string, string> = {};
    if (!headers) {
      return mapped;
    }

    for (const [key, rawValue] of Object.entries(headers)) {
      if (rawValue === undefined) {
        continue;
      }
      const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;
      if (value === undefined) {
        continue;
      }
      mapped[key] = Buffer.isBuffer(value) ? value.toString('utf8') : value;
    }
    return mapped;
  }
}