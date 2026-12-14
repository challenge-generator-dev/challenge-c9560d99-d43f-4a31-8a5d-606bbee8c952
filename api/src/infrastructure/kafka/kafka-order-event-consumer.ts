import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
  KafkaConsumerSettings,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';
import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventValidationError,
  OrderEventValidationIssue,
} from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_HANDLER,
  OrderEventHandler,
} from '../../domain/orders/ports/order-event.ports';
import {
  KAFKA_CONSUMER_SETTINGS,
  KAFKA_TOPIC_SETTINGS,
} from '../config/messaging.config';
import { KafkaConsumedMessage, KafkaConsumerClient } from './kafka.clients';

const DEFAULT_TOPIC = 'orders.events';

@Injectable()
export class KafkaOrderEventConsumer {
  private readonly logger = new Logger(KafkaOrderEventConsumer.name);
  private started = false;
  private stopped = false;

  constructor(
    private readonly client: KafkaConsumerClient,
    @Inject(ORDER_EVENT_HANDLER)
    private readonly handler: OrderEventHandler,
    @Optional()
    @Inject(KAFKA_CONSUMER_SETTINGS)
    private readonly consumerSettings?: KafkaConsumerSettings,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    private readonly topicSettings?: Partial<KafkaTopicSettings>,
  ) {}

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    this.started = true;
    this.stopped = false;
    const topic = this.resolveTopic();
    const fromBeginning = this.consumerSettings?.fromBeginning ?? false;

    try {
      await this.client.subscribe(topic, fromBeginning);
      await this.client.run((message) => this.dispatch(message));
      this.logger.log(
        `Consumidor de órdenes activo en ${topic} con grupo ${
          this.consumerSettings?.groupId ?? 'configurado'
        }.`,
      );
    } catch (error) {
      this.started = false;
      throw error;
    }
  }

  async stop(): Promise<void> {
    this.stopped = true;
    this.started = false;
    await this.client.stop();
    this.logger.log('Consumidor de órdenes detenido.');
  }

  private async dispatch(message: KafkaConsumedMessage): Promise<void> {
    if (this.stopped) {
      return;
    }

    let event: OrderEvent;
    try {
      event = this.decode(message.value);
    } catch (error) {
      this.reportPoison(message, error);
      await this.client.commitOffset(
        message.topic,
        message.partition,
        message.offset,
      );
      return;
    }

    try {
      await this.handler.handle(event);
    } catch (error) {
      this.logger.error(
        `Fallo al entregar ${event.eventId} en ${message.topic}[${message.partition}] ` +
          `offset ${message.offset}; el offset queda sin confirmar: ${this.errorMessage(error)}`,
      );
      throw error;
    }

    await this.client.commitOffset(
      message.topic,
      message.partition,
      message.offset,
    );
  }

  private decode(rawValue: string): OrderEvent {
    let payload: unknown;
    try {
      payload = JSON.parse(rawValue);
    } catch {
      throw new OrderEventValidationError(
        'El valor del mensaje Kafka no es JSON válido.',
        [{ field: 'event', message: 'El valor del mensaje no es JSON válido.' }],
      );
    }

    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      throw new OrderEventValidationError(
        'El mensaje no contiene un evento de orden.',
        [
          {
            field: 'event',
            message: 'Se esperaba un objeto JSON con el evento de orden.',
          },
        ],
      );
    }

    const candidate = payload as Record<string, unknown>;
    const issues: OrderEventValidationIssue[] = [];

    const eventId = this.readRequiredText(candidate.eventId);
    if (!eventId) {
      issues.push({
        field: 'eventId',
        message: 'eventId es obligatorio y no puede estar vacío.',
      });
    }

    const orderId = this.readRequiredText(candidate.orderId);
    if (!orderId) {
      issues.push({
        field: 'orderId',
        message: 'orderId es obligatorio y no puede estar vacío.',
      });
    }

    const status = candidate.status;
    const validStatus =
      typeof status === 'string' &&
      (ORDER_STATUSES as readonly string[]).includes(status);
    if (!validStatus) {
      issues.push({
        field: 'status',
        message: 'status no es un estado de orden válido.',
      });
    }

    const version = candidate.version;
    if (
      typeof version !== 'number' ||
      !Number.isInteger(version) ||
      version <= 0
    ) {
      issues.push({
        field: 'version',
        message: 'version debe ser un entero mayor que cero.',
      });
    }

    const occurredAt = this.readRequiredText(candidate.occurredAt);
    if (!occurredAt || !this.isIsoTimestamp(occurredAt)) {
      issues.push({
        field: 'occurredAt',
        message: 'occurredAt debe ser una fecha ISO-8601 válida.',
      });
    }

    if (issues.length > 0) {
      throw new OrderEventValidationError(
        'El evento de orden recibido no es válido.',
        issues,
      );
    }

    return {
      eventId: eventId as string,
      orderId: orderId as string,
      status: status as OrderEvent['status'],
      version: version as number,
      occurredAt: occurredAt as string,
    };
  }

  private readRequiredText(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private isIsoTimestamp(value: string): boolean {
    const timestamp = Date.parse(value);
    return (
      Number.isFinite(timestamp) &&
      value.includes('T') &&
      /(?:Z|[+-]\d{2}:?\d{2})$/.test(value)
    );
  }

  private resolveTopic(): string {
    const configured = this.topicSettings?.topic;
    if (typeof configured === 'string' && configured.trim().length > 0) {
      return configured.trim();
    }

    const fromEnvironment = process.env.KAFKA_TOPIC;
    if (fromEnvironment && fromEnvironment.trim().length > 0) {
      return fromEnvironment.trim();
    }

    return DEFAULT_TOPIC;
  }

  private reportPoison(message: KafkaConsumedMessage, error: unknown): void {
    this.logger.warn(
      `Mensaje venenoso omitido en ${message.topic}[${message.partition}] ` +
        `offset ${message.offset}: ${this.errorMessage(error)}`,
    );
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}