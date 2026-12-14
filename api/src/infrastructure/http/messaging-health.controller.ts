import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { KafkaTopicBootstrapper } from '../../application/messaging/kafka-topic-bootstrapper';
import {
  KafkaTopicSettings,
  TopicReadiness,
} from '../../domain/messaging/models/kafka-settings.models';
import { ApiErrorResponse } from './order-events.http.models';

const DEFAULT_KAFKA_TOPIC = 'order-events';
const DEFAULT_TOPIC_PARTITIONS = 3;
const DEFAULT_REPLICATION_FACTOR = 1;
const MAX_KAFKA_TOPIC_LENGTH = 249;
const KAFKA_TOPIC_PATTERN = /^[a-zA-Z0-9._-]+$/;

/**
 * Punto de salud de la mensajeria. La configuracion se resuelve en cada
 * peticion para que una variable invalida o un broker caido nunca impidan
 * el arranque del proceso HTTP.
 */
@Controller('health')
export class MessagingHealthController {
  private readonly logger = new Logger(MessagingHealthController.name);

  constructor(private readonly topicBootstrapper: KafkaTopicBootstrapper) {}

  @Get('ready')
  @HttpCode(HttpStatus.OK)
  async readiness(): Promise<TopicReadiness> {
    try {
      const settings = this.resolveTopicSettings();
      return await this.topicBootstrapper.ensureReady(settings);
    } catch (error) {
      this.logUnavailable(error);
      throw new ServiceUnavailableException(this.unavailableResponse());
    }
  }

  private resolveTopicSettings(): KafkaTopicSettings {
    return {
      topic: this.readTopicName('KAFKA_TOPIC'),
      partitions: this.readInteger('KAFKA_TOPIC_PARTITIONS', DEFAULT_TOPIC_PARTITIONS, 1, 1_000),
      replicationFactor: this.readInteger(
        'KAFKA_REPLICATION_FACTOR',
        DEFAULT_REPLICATION_FACTOR,
        1,
        15,
      ),
    };
  }

  private readTopicName(name: string): string {
    const raw = process.env[name]?.trim();
    if (!raw) {
      return DEFAULT_KAFKA_TOPIC;
    }
    if (raw.length > MAX_KAFKA_TOPIC_LENGTH || !KAFKA_TOPIC_PATTERN.test(raw)) {
      throw new Error(`Configuración inválida para ${name}.`);
    }
    return raw;
  }

  private readInteger(name: string, fallback: number, minimum: number, maximum: number): number {
    const raw = process.env[name]?.trim();
    if (!raw) {
      return fallback;
    }
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
      throw new Error(
        `Configuración inválida para ${name}: se esperaba un entero entre ${minimum} y ${maximum}.`,
      );
    }
    return value;
  }

  private unavailableResponse(): ApiErrorResponse {
    return {
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable',
      message: 'La mensajería de eventos no está disponible en este momento.',
    };
  }

  private logUnavailable(error: unknown): void {
    if (error instanceof Error) {
      this.logger.warn(`Readiness de mensajería no disponible: ${error.name}: ${error.message}`);
      if (error.stack) {
        this.logger.debug(error.stack);
      }
      return;
    }
    this.logger.warn(`Readiness de mensajería no disponible: ${String(error)}`);
  }
}