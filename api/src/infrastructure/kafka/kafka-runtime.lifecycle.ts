import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import { KafkaTopicSettings, TopicReadiness } from '../../domain/messaging/models/kafka-settings.models';
import { KafkaTopicBootstrapper } from '../../application/messaging/kafka-topic-bootstrapper';
import { KAFKA_TOPIC_SETTINGS } from '../config/messaging.config';
import { KafkaProducer } from './kafka.clients';
import { KafkaOrderEventConsumer } from './kafka-order-event-consumer';

@Injectable()
export class KafkaRuntimeLifecycle implements OnApplicationBootstrap, OnApplicationShutdown {
  private static readonly DEFAULT_RETRY_DELAY_MS = 5000;
  private static readonly DEFAULT_TOPIC = 'order-events';
  private static readonly DEFAULT_PARTITIONS = 3;
  private static readonly DEFAULT_REPLICATION_FACTOR = 1;

  private readonly logger = new Logger(KafkaRuntimeLifecycle.name);
  private readonly topicSettings: KafkaTopicSettings;
  private readonly retryDelayMs: number;

  private startupPromise?: Promise<void>;
  private shutdownPromise?: Promise<void>;
  private retryTimer?: NodeJS.Timeout;
  private retryWake?: () => void;
  private shuttingDown = false;
  private started = false;

  constructor(
    private readonly topicBootstrapper: KafkaTopicBootstrapper,
    private readonly orderEventConsumer: KafkaOrderEventConsumer,
    private readonly producer: KafkaProducer,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    configuredTopicSettings?: Partial<KafkaTopicSettings> | string,
  ) {
    this.topicSettings = this.resolveTopicSettings(configuredTopicSettings);
    this.retryDelayMs = this.readPositiveEnvironmentInteger(
      'KAFKA_STARTUP_RETRY_MS',
      KafkaRuntimeLifecycle.DEFAULT_RETRY_DELAY_MS,
    );
  }

  onApplicationBootstrap(): void {
    if (this.startupPromise || this.shuttingDown) {
      return;
    }

    this.startupPromise = this.startWithRetry();
    void this.startupPromise.catch((error: unknown) => {
      this.logger.error(`Unexpected Kafka runtime startup failure: ${this.errorMessage(error)}`);
    });
  }

  onApplicationShutdown(signal?: string): Promise<void> {
    if (!this.shutdownPromise) {
      this.shuttingDown = true;
      this.wakeRetry();
      this.shutdownPromise = this.shutdown(signal);
    }

    return this.shutdownPromise;
  }

  private async startWithRetry(): Promise<void> {
    let attempt = 0;

    while (!this.shuttingDown) {
      attempt += 1;

      try {
        const readiness = await this.topicBootstrapper.ensureReady(this.topicSettings);

        if (this.shuttingDown) {
          return;
        }

        this.assertReady(readiness);
        await this.orderEventConsumer.start();

        if (this.shuttingDown) {
          return;
        }

        this.started = true;
        this.logger.log(
          `Kafka runtime started for topic ${this.topicSettings.topic} ` +
            `with ${this.topicSettings.partitions} partitions`,
        );
        return;
      } catch (error) {
        if (this.shuttingDown) {
          return;
        }

        this.logger.warn(
          `Kafka runtime startup attempt ${attempt} failed: ${this.errorMessage(error)}. ` +
            `Retrying in ${this.retryDelayMs}ms.`,
        );
        await this.waitForRetry();
      }
    }
  }

  private async shutdown(signal?: string): Promise<void> {
    const signalDescription = signal ? ` after ${signal}` : '';
    this.logger.log(`Stopping Kafka runtime${signalDescription}`);

    if (this.startupPromise) {
      try {
        await this.startupPromise;
      } catch (error) {
        this.logger.warn(`Kafka startup did not settle cleanly: ${this.errorMessage(error)}`);
      }
    }

    try {
      await this.orderEventConsumer.stop();
    } catch (error) {
      this.logger.warn(`Kafka consumer stop failed: ${this.errorMessage(error)}`);
    }

    try {
      await this.producer.disconnect();
    } catch (error) {
      this.logger.warn(`Kafka producer disconnect failed: ${this.errorMessage(error)}`);
    }

    this.started = false;
    this.logger.log('Kafka runtime stopped');
  }

  private assertReady(readiness: TopicReadiness): void {
    if (!readiness || readiness.ready !== true) {
      throw new Error(`Kafka topic ${this.topicSettings.topic} did not report ready=true`);
    }
  }

  private resolveTopicSettings(
    configured: Partial<KafkaTopicSettings> | string | undefined,
  ): KafkaTopicSettings {
    const environmentTopic = this.readEnvironmentText('KAFKA_TOPIC');
    const environmentPartitions = this.readPositiveEnvironmentInteger(
      'KAFKA_TOPIC_PARTITIONS',
      KafkaRuntimeLifecycle.DEFAULT_PARTITIONS,
    );
    const environmentReplicationFactor = this.readPositiveEnvironmentInteger(
      'KAFKA_REPLICATION_FACTOR',
      KafkaRuntimeLifecycle.DEFAULT_REPLICATION_FACTOR,
    );

    if (typeof configured === 'string') {
      return {
        topic: configured,
        partitions: environmentPartitions,
        replicationFactor: environmentReplicationFactor,
      };
    }

    return {
      topic: configured?.topic ?? environmentTopic ?? KafkaRuntimeLifecycle.DEFAULT_TOPIC,
      partitions: configured?.partitions ?? environmentPartitions,
      replicationFactor: configured?.replicationFactor ?? environmentReplicationFactor,
    };
  }

  private readEnvironmentText(name: string): string | undefined {
    const value = process.env[name]?.trim();
    return value && value.length > 0 ? value : undefined;
  }

  private readPositiveEnvironmentInteger(name: string, fallback: number): number {
    const raw = process.env[name];

    if (raw === undefined || raw.trim().length === 0) {
      return fallback;
    }

    const value = Number(raw);
    return Number.isSafeInteger(value) && value > 0 ? value : fallback;
  }

  private waitForRetry(): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.retryTimer = undefined;
        this.retryWake = undefined;
        resolve();
      }, this.retryDelayMs);

      this.retryTimer = timer;
      this.retryWake = resolve;
      timer.unref();
    });
  }

  private wakeRetry(): void {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = undefined;
    }

    const wake = this.retryWake;
    this.retryWake = undefined;
    wake?.();
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}