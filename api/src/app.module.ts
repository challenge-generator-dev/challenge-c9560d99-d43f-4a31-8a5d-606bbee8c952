import { Module, type Provider } from '@nestjs/common';

import { KafkaTopicBootstrapper } from './application/messaging/kafka-topic-bootstrapper';
import { LiveOrderEventFeed } from './application/orders/live-order-event-feed';
import { OrderEventService } from './application/orders/order-event.service';
import {
  type KafkaConnectionSettings,
  type KafkaConsumerSettings,
  type KafkaPublishSettings,
  type KafkaTopicSettings,
} from './domain/messaging/models/kafka-settings.models';
import { KAFKA_ADMIN, type KafkaAdmin } from './domain/messaging/ports/kafka-admin.port';
import {
  type OrderEventHandler,
  type OrderEventPublisher,
  ORDER_EVENT_COMMANDS,
  ORDER_EVENT_HANDLER,
  ORDER_EVENT_PUBLISHER,
  ORDER_EVENT_STREAM,
} from './domain/orders/ports/order-event.ports';
import {
  KAFKA_CONSUMER_SETTINGS,
  KAFKA_PUBLISH_SETTINGS,
  KAFKA_TOPIC_SETTINGS,
} from './infrastructure/config/messaging.config';
import { ApiHttpExceptionFilter } from './infrastructure/http/api-http-exception.filter';
import { MessagingHealthController } from './infrastructure/http/messaging-health.controller';
import { OrderEventPublicationController } from './infrastructure/http/order-event-publication.controller';
import { OrderEventSseEndpoint } from './infrastructure/http/order-event-sse.endpoint';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventPublisher } from './infrastructure/kafka/kafka-order-event-publisher';
import { KafkaRuntimeLifecycle } from './infrastructure/kafka/kafka-runtime.lifecycle';
import {
  KafkaConsumerClient,
  KafkaProducer,
} from './infrastructure/kafka/kafka.clients';
import { KafkaJsAdminAdapter } from './infrastructure/kafka/kafkajs-admin.adapter';

const KAFKA_CONNECTION_SETTINGS = Symbol('KAFKA_CONNECTION_SETTINGS');
const KAFKA_INSTANCE_ID = Symbol('KAFKA_INSTANCE_ID');

const DEFAULT_BROKERS = ['localhost:9092'];
const DEFAULT_TOPIC = 'order-events';
const DEFAULT_CONSUMER_GROUP = 'order-events-live';

function readEnvironmentText(name: string): string | undefined {
  const value = process.env[name];
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readText(name: string, fallback: string): string {
  return readEnvironmentText(name) ?? fallback;
}

function readInteger(name: string, fallback: number, minimum: number, maximum: number): number {
  const raw = readEnvironmentText(name);
  if (raw === undefined) {
    return fallback;
  }
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : fallback;
}

function readBoolean(name: string, fallback: boolean): boolean {
  const raw = readEnvironmentText(name)?.toLowerCase();
  if (raw === undefined) {
    return fallback;
  }
  if (['true', '1', 'yes', 'si'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no'].includes(raw)) {
    return false;
  }
  return fallback;
}

function sanitizeIdentifier(value: string, fallback: string, maximumLength = 200): string {
  const sanitized = value
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .slice(0, maximumLength);
  return sanitized.length > 0 ? sanitized : fallback;
}

function resolveInstanceId(): string {
  const configured = readEnvironmentText('KAFKA_INSTANCE_ID');
  if (configured !== undefined) {
    return sanitizeIdentifier(configured, 'api');
  }
  return sanitizeIdentifier(`api-${process.pid}-${Date.now().toString(36)}`, 'api');
}

function resolveBrokers(): string[] {
  const configured = readText('KAFKA_BROKERS', DEFAULT_BROKERS.join(','));
  const brokers = configured
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
  return brokers.length > 0 ? brokers : [...DEFAULT_BROKERS];
}

function resolveTopic(): string {
  const configured = readText('KAFKA_TOPIC', DEFAULT_TOPIC);
  return /^[a-zA-Z0-9._-]{1,249}$/.test(configured) ? configured : DEFAULT_TOPIC;
}

function resolveAcknowledgements(): -1 | 0 | 1 {
  const configured = readEnvironmentText('KAFKA_PUBLISH_ACKS');
  if (configured === '0') {
    return 0;
  }
  if (configured === '1') {
    return 1;
  }
  return -1;
}

// La configuración local siempre tiene valores por defecto: la ausencia de una
// variable no impide abrir el puerto HTTP ni iniciar los reintentos de Kafka.
const configurationProviders: Provider[] = [
  {
    provide: KAFKA_INSTANCE_ID,
    useFactory: (): string => resolveInstanceId(),
  },
  {
    provide: KAFKA_CONNECTION_SETTINGS,
    inject: [KAFKA_INSTANCE_ID],
    useFactory: (instanceId: string): KafkaConnectionSettings => ({
      clientId: sanitizeIdentifier(
        readText('KAFKA_CLIENT_ID', `order-events-api-${instanceId}`),
        'order-events-api',
      ),
      brokers: resolveBrokers(),
      connectionTimeoutMs: readInteger('KAFKA_CONNECTION_TIMEOUT_MS', 3000, 100, 120000),
      requestTimeoutMs: readInteger('KAFKA_REQUEST_TIMEOUT_MS', 5000, 100, 120000),
    }),
  },
  {
    provide: KAFKA_TOPIC_SETTINGS,
    useFactory: (): KafkaTopicSettings => ({
      topic: resolveTopic(),
      partitions: readInteger('KAFKA_TOPIC_PARTITIONS', 3, 1, 1000),
      replicationFactor: readInteger('KAFKA_REPLICATION_FACTOR', 1, 1, 15),
    }),
  },
  {
    provide: KAFKA_PUBLISH_SETTINGS,
    useFactory: (): KafkaPublishSettings => ({
      acks: resolveAcknowledgements(),
      idempotent: readBoolean('KAFKA_PUBLISH_IDEMPOTENT', true),
      timeoutMs: readInteger('KAFKA_PUBLISH_TIMEOUT_MS', 5000, 100, 120000),
    }),
  },
  {
    provide: KAFKA_CONSUMER_SETTINGS,
    inject: [KAFKA_INSTANCE_ID],
    useFactory: (instanceId: string): KafkaConsumerSettings => {
      const baseGroupId = sanitizeIdentifier(
        readText('KAFKA_CONSUMER_GROUP_ID', DEFAULT_CONSUMER_GROUP),
        DEFAULT_CONSUMER_GROUP,
      );
      const groupId = `${baseGroupId}-${instanceId}`.slice(0, 249);
      const configuredGroupInstanceId = readEnvironmentText('KAFKA_GROUP_INSTANCE_ID');
      const groupInstanceId =
        configuredGroupInstanceId === undefined
          ? undefined
          : sanitizeIdentifier(configuredGroupInstanceId, '');
      const sessionTimeoutMs = readInteger(
        'KAFKA_CONSUMER_SESSION_TIMEOUT_MS',
        30000,
        6000,
        300000,
      );
      const requestedHeartbeat = readInteger(
        'KAFKA_CONSUMER_HEARTBEAT_INTERVAL_MS',
        3000,
        100,
        60000,
      );
      const heartbeatIntervalMs = Math.min(
        requestedHeartbeat,
        Math.max(100, Math.floor(sessionTimeoutMs / 3)),
      );

      return {
        groupId,
        baseGroupId,
        instanceId,
        ...(groupInstanceId !== undefined && groupInstanceId.length > 0
          ? { groupInstanceId }
          : {}),
        fromBeginning: readBoolean('KAFKA_CONSUMER_FROM_BEGINNING', false),
        autoCommit: false,
        sessionTimeoutMs,
        heartbeatIntervalMs,
      };
    },
  },
];

const kafkaProviders: Provider[] = [
  {
    provide: KafkaProducer,
    inject: [KAFKA_CONNECTION_SETTINGS, KAFKA_PUBLISH_SETTINGS],
    useFactory: (
      connection: KafkaConnectionSettings,
      publishSettings: KafkaPublishSettings,
    ): KafkaProducer => new KafkaProducer(connection, publishSettings),
  },
  {
    provide: KafkaConsumerClient,
    inject: [KAFKA_CONNECTION_SETTINGS, KAFKA_CONSUMER_SETTINGS],
    useFactory: (
      connection: KafkaConnectionSettings,
      consumerSettings: KafkaConsumerSettings,
    ): KafkaConsumerClient => new KafkaConsumerClient(connection, consumerSettings),
  },
  {
    provide: KafkaJsAdminAdapter,
    inject: [KAFKA_CONNECTION_SETTINGS, KAFKA_TOPIC_SETTINGS],
    useFactory: (
      connection: KafkaConnectionSettings,
      topicSettings: KafkaTopicSettings,
    ): KafkaJsAdminAdapter => new KafkaJsAdminAdapter(connection, topicSettings),
  },
  {
    provide: KAFKA_ADMIN,
    useExisting: KafkaJsAdminAdapter,
  },
  {
    provide: KafkaTopicBootstrapper,
    inject: [KAFKA_ADMIN],
    useFactory: (kafkaAdmin: KafkaAdmin): KafkaTopicBootstrapper =>
      new KafkaTopicBootstrapper(kafkaAdmin),
  },
  {
    provide: KafkaOrderEventPublisher,
    inject: [KafkaProducer, KAFKA_TOPIC_SETTINGS, KAFKA_PUBLISH_SETTINGS],
    useFactory: (
      producer: KafkaProducer,
      topicSettings: KafkaTopicSettings,
      publishSettings: KafkaPublishSettings,
    ): KafkaOrderEventPublisher =>
      new KafkaOrderEventPublisher(producer, topicSettings, publishSettings),
  },
  {
    provide: ORDER_EVENT_PUBLISHER,
    useExisting: KafkaOrderEventPublisher,
  },
  {
    provide: OrderEventService,
    inject: [ORDER_EVENT_PUBLISHER],
    useFactory: (publisher: OrderEventPublisher): OrderEventService =>
      new OrderEventService(publisher),
  },
  {
    provide: ORDER_EVENT_COMMANDS,
    useExisting: OrderEventService,
  },
  {
    provide: LiveOrderEventFeed,
    useClass: LiveOrderEventFeed,
  },
  {
    provide: ORDER_EVENT_HANDLER,
    useExisting: LiveOrderEventFeed,
  },
  {
    provide: ORDER_EVENT_STREAM,
    useExisting: LiveOrderEventFeed,
  },
  {
    provide: KafkaOrderEventConsumer,
    inject: [
      KafkaConsumerClient,
      ORDER_EVENT_HANDLER,
      KAFKA_CONSUMER_SETTINGS,
      KAFKA_TOPIC_SETTINGS,
    ],
    useFactory: (
      client: KafkaConsumerClient,
      handler: OrderEventHandler,
      consumerSettings: KafkaConsumerSettings,
      topicSettings: KafkaTopicSettings,
    ): KafkaOrderEventConsumer =>
      new KafkaOrderEventConsumer(client, handler, consumerSettings, topicSettings),
  },
  {
    provide: KafkaRuntimeLifecycle,
    inject: [
      KafkaTopicBootstrapper,
      KafkaOrderEventConsumer,
      KafkaProducer,
      KAFKA_TOPIC_SETTINGS,
    ],
    useFactory: (
      topicBootstrapper: KafkaTopicBootstrapper,
      orderEventConsumer: KafkaOrderEventConsumer,
      producer: KafkaProducer,
      topicSettings: KafkaTopicSettings,
    ): KafkaRuntimeLifecycle =>
      new KafkaRuntimeLifecycle(
        topicBootstrapper,
        orderEventConsumer,
        producer,
        topicSettings,
      ),
  },
  ApiHttpExceptionFilter,
];

@Module({
  imports: [],
  controllers: [
    OrderEventPublicationController,
    OrderEventSseEndpoint,
    MessagingHealthController,
  ],
  providers: [...configurationProviders, ...kafkaProviders],
  exports: [
    KAFKA_TOPIC_SETTINGS,
    KAFKA_PUBLISH_SETTINGS,
    KAFKA_CONSUMER_SETTINGS,
    KAFKA_ADMIN,
    ORDER_EVENT_COMMANDS,
    ORDER_EVENT_PUBLISHER,
    ORDER_EVENT_HANDLER,
    ORDER_EVENT_STREAM,
  ],
})
export class AppModule {}