export interface KafkaConnectionSettings {
  clientId: string;
  brokers: string[];
  connectionTimeoutMs: number;
  requestTimeoutMs: number;
}

export interface KafkaTopicSettings {
  topic: string;
  partitions: number;
  replicationFactor: number;
}

export interface KafkaPublishSettings {
  acks: -1 | 0 | 1;
  idempotent: boolean;
  timeoutMs: number;
}

export interface KafkaConsumerSettings {
  groupId: string;
  baseGroupId: string;
  instanceId: string;
  groupInstanceId?: string;
  fromBeginning: boolean;
  autoCommit: false;
  sessionTimeoutMs: number;
  heartbeatIntervalMs: number;
}

export interface KafkaMessagingSettings {
  connection: KafkaConnectionSettings;
  topic: KafkaTopicSettings;
  publish: KafkaPublishSettings;
  consumer: KafkaConsumerSettings;
}

export interface TopicReadiness {
  ready: boolean;
  topic: string;
  partitions: number;
  replicationFactor: number;
  checkedAt: string;
}

export interface KafkaTopicDescription {
  topic: string;
  exists: boolean;
  partitions: number;
  replicationFactor: number;
  partitionIds: number[];
}

export class KafkaTopicConfigurationError extends Error {
  readonly expected?: KafkaTopicSettings;
  readonly actual?: KafkaTopicDescription;

  constructor(
    message: string,
    expected?: KafkaTopicSettings,
    actual?: KafkaTopicDescription,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'KafkaTopicConfigurationError';
    this.expected = expected;
    this.actual = actual;
  }
}