import { Inject, Injectable } from '@nestjs/common';

import {
  KafkaTopicConfigurationError,
  KafkaTopicDescription,
  KafkaTopicSettings,
  TopicReadiness,
} from '../../domain/messaging/models/kafka-settings.models';
import { KAFKA_ADMIN, KafkaAdmin } from '../../domain/messaging/ports/kafka-admin.port';

const TOPIC_NAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const MAX_TOPIC_NAME_LENGTH = 249;

/**
 * Prepara la topología de Kafka antes de habilitar publicación o consumo.
 * Crea únicamente el topic ausente y nunca altera uno existente incompatible.
 */
@Injectable()
export class KafkaTopicBootstrapper {
  constructor(@Inject(KAFKA_ADMIN) private readonly kafkaAdmin: KafkaAdmin) {}

  async ensureReady(settings: KafkaTopicSettings): Promise<TopicReadiness> {
    const issues = this.validate(settings);
    if (issues.length > 0) {
      throw new KafkaTopicConfigurationError(
        `Configuración inválida del topic Kafka: ${issues.join('; ')}.`,
        settings,
      );
    }

    const existing = await this.describe(settings);

    if (existing && existing.exists) {
      this.assertCompatible(settings, existing);
      return this.toReadiness(settings, existing);
    }

    await this.create(settings);

    const confirmed = await this.describe(settings);
    if (!confirmed || !confirmed.exists) {
      throw new KafkaTopicConfigurationError(
        `El topic "${settings.topic}" no quedó disponible después del intento de creación; la mensajería no está lista.`,
        settings,
        confirmed ?? undefined,
      );
    }

    this.assertCompatible(settings, confirmed);
    return this.toReadiness(settings, confirmed);
  }

  private validate(settings: KafkaTopicSettings): string[] {
    if (!settings || typeof settings !== 'object') {
      return ['la configuración del topic es obligatoria'];
    }

    const issues: string[] = [];
    const topic = typeof settings.topic === 'string' ? settings.topic.trim() : '';

    if (topic.length === 0) {
      issues.push('topic: el nombre del topic es obligatorio');
    } else if (topic.length > MAX_TOPIC_NAME_LENGTH) {
      issues.push(`topic: el nombre no puede superar ${MAX_TOPIC_NAME_LENGTH} caracteres`);
    } else if (!TOPIC_NAME_PATTERN.test(topic) || topic === '.' || topic === '..') {
      issues.push('topic: solo se permiten letras, números, punto, guion y guion bajo');
    }

    if (!Number.isInteger(settings.partitions) || settings.partitions < 1) {
      issues.push('partitions: debe ser un entero mayor o igual que uno');
    }

    if (!Number.isInteger(settings.replicationFactor) || settings.replicationFactor < 1) {
      issues.push('replicationFactor: debe ser un entero mayor o igual que uno');
    }

    return issues;
  }

  private async describe(settings: KafkaTopicSettings): Promise<KafkaTopicDescription | null> {
    try {
      return await this.kafkaAdmin.describeTopic(settings.topic);
    } catch (error) {
      throw new KafkaTopicConfigurationError(
        `No se pudo consultar la metadata del topic "${settings.topic}" en Kafka; el arranque falla con readiness=false. Causa: ${this.errorMessage(error)}`,
        settings,
        undefined,
        { cause: error },
      );
    }
  }

  private async create(settings: KafkaTopicSettings): Promise<void> {
    try {
      await this.kafkaAdmin.createTopic(settings);
    } catch (error) {
      const concurrent = await this.describeIgnoringFailure(settings.topic);
      if (concurrent && concurrent.exists) {
        return;
      }
      throw new KafkaTopicConfigurationError(
        `No se pudo crear el topic "${settings.topic}" en Kafka; el arranque falla con readiness=false. Causa: ${this.errorMessage(error)}`,
        settings,
        undefined,
        { cause: error },
      );
    }
  }

  private async describeIgnoringFailure(topic: string): Promise<KafkaTopicDescription | null> {
    try {
      return await this.kafkaAdmin.describeTopic(topic);
    } catch {
      return null;
    }
  }

  private assertCompatible(settings: KafkaTopicSettings, actual: KafkaTopicDescription): void {
    const compatible =
      actual.partitions === settings.partitions &&
      actual.replicationFactor === settings.replicationFactor;

    if (!compatible) {
      throw new KafkaTopicConfigurationError(
        `El topic "${settings.topic}" ya existe con una configuración incompatible: se esperaban ${settings.partitions} particiones y factor de replicación ${settings.replicationFactor}, pero tiene ${actual.partitions} particiones y factor de replicación ${actual.replicationFactor}. El topic existente no se modifica.`,
        settings,
        actual,
      );
    }
  }

  private toReadiness(
    settings: KafkaTopicSettings,
    actual: KafkaTopicDescription,
  ): TopicReadiness {
    return {
      ready: true,
      topic: actual.topic || settings.topic,
      partitions: actual.partitions,
      replicationFactor: actual.replicationFactor,
      checkedAt: new Date().toISOString(),
    };
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}