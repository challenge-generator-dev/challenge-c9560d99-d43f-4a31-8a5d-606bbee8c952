import { randomUUID } from 'node:crypto';
import { hostname } from 'node:os';
import type { Provider } from '@nestjs/common';
import {
  KafkaConnectionSettings,
  KafkaConsumerSettings,
  KafkaPublishSettings,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';

export const KAFKA_CONNECTION_SETTINGS = 'KAFKA_CONNECTION_SETTINGS';
export const KAFKA_TOPIC_SETTINGS = 'KAFKA_TOPIC_SETTINGS';
export const KAFKA_PUBLISH_SETTINGS = 'KAFKA_PUBLISH_SETTINGS';
export const KAFKA_CONSUMER_SETTINGS = 'KAFKA_CONSUMER_SETTINGS';

type Environment = NodeJS.ProcessEnv | Record<string, string | undefined>;

function readString(environment: Environment, key: string, fallback: string): string {
  const value = environment[key]?.trim();
  return value && value.length > 0 ? value : fallback;
}

function readOptionalString(environment: Environment, key: string): string | undefined {
  const value = environment[key]?.trim();
  return value && value.length > 0 ? value : undefined;
}

function readInteger(
  environment: Environment,
  key: string,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = environment[key]?.trim();
  if (!raw) {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new Error(
      `Configuración inválida para ${key}: se esperaba un entero entre ${minimum} y ${maximum}, se recibió "${raw}".`,
    );
  }
  return value;
}

function readBoolean(environment: Environment, key: string, fallback: boolean): boolean {
  const raw = environment[key]?.trim().toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (['true', '1', 'yes', 'si'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no'].includes(raw)) {
    return false;
  }
  throw new Error(`Configuración inválida para ${key}: se esperaba true o false, se recibió "${raw}".`);
}

function readBrokers(environment: Environment): string[] {
  const configured = readString(environment, 'KAFKA_BROKERS', 'localhost:9092');
  const brokers = configured
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  if (brokers.length === 0) {
    throw new Error('KAFKA_BROKERS debe contener al menos un broker con formato host:puerto.');
  }

  for (const broker of brokers) {
    if (!/^\[?[a-zA-Z0-9._-]+\]?:\d{1,5}$/.test(broker)) {
      throw new Error(`Broker Kafka inválido en KAFKA_BROKERS: "${broker}". Use el formato host:puerto.`);
    }
  }
  return brokers;
}

export function resolveKafkaInstanceId(environment: Environment = process.env): string {
  const explicit = readOptionalString(environment, 'KAFKA_INSTANCE_ID');
  const generated = `${hostname() || 'api'}-${process.pid}-${randomUUID().slice(0, 8)}`;
  return (explicit ?? generated).replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 120) || 'api';
}

export function readKafkaConnectionSettings(
  environment: Environment = process.env,
): KafkaConnectionSettings {
  return {
    clientId: readString(environment, 'KAFKA_CLIENT_ID', 'order-live-board-api'),
    brokers: readBrokers(environment),
    connectionTimeoutMs: readInteger(environment, 'KAFKA_CONNECTION_TIMEOUT_MS', 3000, 100, 120000),
    requestTimeoutMs: readInteger(environment, 'KAFKA_REQUEST_TIMEOUT_MS', 30000, 1000, 300000),
  };
}

export function readKafkaTopicSettings(
  environment: Environment = process.env,
): KafkaTopicSettings {
  const topic = readString(environment, 'KAFKA_TOPIC', 'order-events');
  if (!/^[a-zA-Z0-9._-]{1,249}$/.test(topic)) {
    throw new Error(`KAFKA_TOPIC contiene caracteres no válidos: "${topic}".`);
  }
  return {
    topic,
    partitions: readInteger(environment, 'KAFKA_TOPIC_PARTITIONS', 3, 1, 1000),
    replicationFactor: readInteger(environment, 'KAFKA_REPLICATION_FACTOR', 1, 1, 100),
  };
}

export function readKafkaPublishSettings(
  environment: Environment = process.env,
): KafkaPublishSettings {
  return {
    acks: -1,
    idempotent: true,
    timeoutMs: readInteger(environment, 'KAFKA_PUBLISH_TIMEOUT_MS', 10000, 1000, 300000),
  };
}

export function readKafkaConsumerSettings(
  environment: Environment = process.env,
): KafkaConsumerSettings {
  const baseGroupId = readString(environment, 'KAFKA_CONSUMER_GROUP_ID', 'order-live-board');
  const instanceId = resolveKafkaInstanceId(environment);
  const groupInstanceId = readOptionalString(environment, 'KAFKA_CONSUMER_GROUP_INSTANCE_ID');

  return {
    baseGroupId,
    instanceId,
    groupId: `${baseGroupId}-${instanceId}`,
    ...(groupInstanceId ? { groupInstanceId } : {}),
    fromBeginning: readBoolean(environment, 'KAFKA_CONSUMER_FROM_BEGINNING', false),
    autoCommit: false,
    sessionTimeoutMs: readInteger(environment, 'KAFKA_SESSION_TIMEOUT_MS', 30000, 6000, 300000),
    heartbeatIntervalMs: readInteger(environment, 'KAFKA_HEARTBEAT_INTERVAL_MS', 3000, 500, 60000),
  };
}

export const KAFKA_CONNECTION_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_CONNECTION_SETTINGS,
  useFactory: (): KafkaConnectionSettings => readKafkaConnectionSettings(),
};

export const KAFKA_TOPIC_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_TOPIC_SETTINGS,
  useFactory: (): KafkaTopicSettings => readKafkaTopicSettings(),
};

export const KAFKA_PUBLISH_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_PUBLISH_SETTINGS,
  useFactory: (): KafkaPublishSettings => readKafkaPublishSettings(),
};

export const KAFKA_CONSUMER_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_CONSUMER_SETTINGS,
  useFactory: (): KafkaConsumerSettings => readKafkaConsumerSettings(),
};

export const MESSAGING_CONFIG_PROVIDERS: Provider[] = [
  KAFKA_CONNECTION_SETTINGS_PROVIDER,
  KAFKA_TOPIC_SETTINGS_PROVIDER,
  KAFKA_PUBLISH_SETTINGS_PROVIDER,
  KAFKA_CONSUMER_SETTINGS_PROVIDER,
];