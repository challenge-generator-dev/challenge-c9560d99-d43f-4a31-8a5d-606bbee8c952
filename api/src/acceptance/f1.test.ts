import { KafkaTopicBootstrapper } from '../application/messaging/kafka-topic-bootstrapper';
import {
  KafkaTopicConfigurationError,
  KafkaTopicDescription,
  KafkaTopicSettings,
} from '../domain/messaging/models/kafka-settings.models';
import { KafkaAdmin } from '../domain/messaging/ports/kafka-admin.port';

class FakeKafkaAdmin implements KafkaAdmin {
  readonly describeCalls: string[] = [];
  readonly createCalls: KafkaTopicSettings[] = [];
  private index = 0;

  constructor(
    private readonly results: ReadonlyArray<KafkaTopicDescription | null | Error>,
  ) {}

  async describeTopic(topic: string): Promise<KafkaTopicDescription | null> {
    this.describeCalls.push(topic);
    const result = this.results[Math.min(this.index, this.results.length - 1)];
    this.index += 1;
    if (result instanceof Error) {
      throw result;
    }
    return result ?? null;
  }

  async createTopic(settings: KafkaTopicSettings): Promise<void> {
    this.createCalls.push(settings);
  }
}

function buildSettings(overrides: Partial<KafkaTopicSettings> = {}): KafkaTopicSettings {
  return { topic: 'orders.events', partitions: 3, replicationFactor: 1, ...overrides };
}

function buildDescription(
  overrides: Partial<KafkaTopicDescription> = {},
): KafkaTopicDescription {
  return {
    topic: 'orders.events',
    exists: true,
    partitions: 3,
    replicationFactor: 1,
    partitionIds: [0, 1, 2],
    ...overrides,
  };
}

describe('KafkaTopicBootstrapper', () => {
  it('crea el topic cuando no existe', async () => {
    const settings = buildSettings();
    const admin = new FakeKafkaAdmin([null, buildDescription()]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    const readiness = await bootstrapper.ensureReady(settings);

    expect(admin.createCalls).toEqual([settings]);
    expect(admin.describeCalls).toEqual(['orders.events', 'orders.events']);
    expect(readiness).toMatchObject({
      ready: true,
      topic: 'orders.events',
      partitions: 3,
      replicationFactor: 1,
    });
    expect(Number.isNaN(Date.parse(readiness.checkedAt))).toBe(false);
  });

  it('reutiliza un topic compatible', async () => {
    const admin = new FakeKafkaAdmin([buildDescription()]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    const readiness = await bootstrapper.ensureReady(buildSettings());

    expect(admin.createCalls).toHaveLength(0);
    expect(admin.describeCalls).toEqual(['orders.events']);
    expect(readiness.ready).toBe(true);
    expect(readiness.partitions).toBe(3);
    expect(readiness.replicationFactor).toBe(1);
  });

  it('rechaza configuración inválida antes de usar el administrador', async () => {
    const admin = new FakeKafkaAdmin([buildDescription()]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    await expect(
      bootstrapper.ensureReady(buildSettings({ topic: '   ' })),
    ).rejects.toBeInstanceOf(KafkaTopicConfigurationError);
    await expect(
      bootstrapper.ensureReady(buildSettings({ partitions: 0 })),
    ).rejects.toBeInstanceOf(KafkaTopicConfigurationError);

    expect(admin.describeCalls).toHaveLength(0);
    expect(admin.createCalls).toHaveLength(0);
  });

  it('falla el arranque cuando el broker está inaccesible', async () => {
    const timeout = new Error('Connection timeout after 5000ms');
    const admin = new FakeKafkaAdmin([timeout]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    let captured: unknown;
    try {
      await bootstrapper.ensureReady(buildSettings());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaTopicConfigurationError);
    const configurationError = captured as KafkaTopicConfigurationError;
    expect(configurationError.cause).toBe(timeout);
    expect(configurationError.message).toContain('Connection timeout after 5000ms');
    expect(configurationError.message).toContain('readiness=false');
    expect(admin.createCalls).toHaveLength(0);
  });

  it('rechaza un topic existente incompatible', async () => {
    const incompatible = buildDescription({ partitions: 1, partitionIds: [0] });
    const admin = new FakeKafkaAdmin([incompatible]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    let captured: unknown;
    try {
      await bootstrapper.ensureReady(buildSettings());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaTopicConfigurationError);
    const configurationError = captured as KafkaTopicConfigurationError;
    expect(configurationError.expected).toEqual(buildSettings());
    expect(configurationError.actual).toEqual(incompatible);
    expect(admin.createCalls).toHaveLength(0);
    expect(admin.describeCalls).toEqual(['orders.events']);
  });
});