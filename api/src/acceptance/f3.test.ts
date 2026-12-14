import { KafkaConsumerSettings } from '../domain/messaging/models/kafka-settings.models';
import { OrderEvent } from '../domain/orders/models/order-event.models';
import {
  OrderEventHandler,
  OrderEventSubscriber,
} from '../domain/orders/ports/order-event.ports';
import { LiveOrderEventFeed } from '../application/orders/live-order-event-feed';
import {
  KafkaConsumedMessage,
  KafkaConsumerClient,
} from '../infrastructure/kafka/kafka.clients';
import { KafkaOrderEventConsumer } from '../infrastructure/kafka/kafka-order-event-consumer';

const CONSUMER_SETTINGS: KafkaConsumerSettings = {
  groupId: 'orders-api-test',
  baseGroupId: 'orders-api',
  instanceId: 'test',
  fromBeginning: false,
  autoCommit: false,
  sessionTimeoutMs: 30000,
  heartbeatIntervalMs: 3000,
};

function buildEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    version: 1,
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildMessage(value: string, offset: string): KafkaConsumedMessage {
  return {
    topic: 'orders.events',
    partition: 0,
    offset,
    key: 'order-1',
    value,
    headers: {},
    timestamp: '2026-01-01T00:00:00.000Z',
  };
}

class FakeKafkaConsumerClient {
  readonly groupId = 'orders-api-test';
  readonly subscriptions: Array<{
    topic: string;
    fromBeginning?: boolean;
  }> = [];
  readonly committed: Array<{
    topic: string;
    partition: number;
    offset: string;
  }> = [];
  stopped = false;
  onCommit?: (offset: string) => void;
  private handler?: (message: KafkaConsumedMessage) => Promise<void>;

  async subscribe(
    topics: string | readonly string[],
    fromBeginning?: boolean,
  ): Promise<void> {
    this.subscriptions.push({
      topic: Array.isArray(topics) ? topics.join(',') : (topics as string),
      fromBeginning,
    });
  }

  async run(
    handler: (message: KafkaConsumedMessage) => Promise<void>,
  ): Promise<void> {
    this.handler = handler;
  }

  async commitOffset(
    topic: string,
    partition: number,
    offset: string,
  ): Promise<void> {
    this.committed.push({ topic, partition, offset });
    this.onCommit?.(offset);
  }

  async stop(): Promise<void> {
    this.stopped = true;
  }

  deliver(message: KafkaConsumedMessage): Promise<void> {
    if (!this.handler) {
      throw new Error('El consumidor no registró un manejador de mensajes.');
    }
    return this.handler(message);
  }
}

class FakeOrderEventHandler implements OrderEventHandler {
  readonly attempts: OrderEvent[] = [];
  readonly events: OrderEvent[] = [];

  constructor(private readonly failure?: Error) {}

  async handle(event: OrderEvent): Promise<void> {
    this.attempts.push(event);
    if (this.failure) {
      throw this.failure;
    }
    this.events.push(event);
  }
}

function setup(handler: OrderEventHandler): {
  client: FakeKafkaConsumerClient;
  consumer: KafkaOrderEventConsumer;
} {
  const client = new FakeKafkaConsumerClient();
  const consumer = new KafkaOrderEventConsumer(
    client as unknown as KafkaConsumerClient,
    handler,
    CONSUMER_SETTINGS,
    { topic: 'orders.events' },
  );
  return { client, consumer };
}

describe('KafkaOrderEventConsumer', () => {
  it('entrega el evento antes de confirmar el offset', async () => {
    const sequence: string[] = [];
    const handler: OrderEventHandler = {
      async handle(event: OrderEvent): Promise<void> {
        sequence.push(`handled:${event.eventId}`);
      },
    };
    const { client, consumer } = setup(handler);
    client.onCommit = () => sequence.push('committed');

    await consumer.start();
    const event = buildEvent();
    await client.deliver(buildMessage(JSON.stringify(event), '42'));

    expect(sequence).toEqual(['handled:evt-1', 'committed']);
    expect(client.subscriptions).toEqual([
      { topic: 'orders.events', fromBeginning: false },
    ]);
    expect(client.committed).toEqual([
      { topic: 'orders.events', partition: 0, offset: '42' },
    ]);
  });

  it('omite un mensaje con JSON inválido sin bloquear la partición', async () => {
    const handler = new FakeOrderEventHandler();
    const { client, consumer } = setup(handler);

    await consumer.start();
    await client.deliver(buildMessage('{not-json', '7'));

    expect(handler.attempts).toHaveLength(0);
    expect(client.committed).toEqual([
      { topic: 'orders.events', partition: 0, offset: '7' },
    ]);
  });

  it('omite un evento sin identidad obligatoria', async () => {
    const handler = new FakeOrderEventHandler();
    const { client, consumer } = setup(handler);
    const withoutEventId = {
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
      occurredAt: '2026-01-01T00:00:00.000Z',
    };
    const withoutOrderId = {
      eventId: 'evt-2',
      status: 'CREATED',
      version: 1,
      occurredAt: '2026-01-01T00:00:00.000Z',
    };

    await consumer.start();
    await client.deliver(buildMessage(JSON.stringify(withoutEventId), '8'));
    await client.deliver(buildMessage(JSON.stringify(withoutOrderId), '9'));

    expect(handler.attempts).toHaveLength(0);
    expect(client.committed.map((commit) => commit.offset)).toEqual(['8', '9']);
  });

  it('no confirma el offset si falla el manejador', async () => {
    const handler = new FakeOrderEventHandler(
      new Error('fallo de proyección SSE'),
    );
    const { client, consumer } = setup(handler);

    await consumer.start();

    await expect(
      client.deliver(buildMessage(JSON.stringify(buildEvent()), '11')),
    ).rejects.toThrow('fallo de proyección SSE');
    expect(handler.attempts).toHaveLength(1);
    expect(client.committed).toHaveLength(0);
  });

  it('detiene el consumo limpiamente', async () => {
    const handler = new FakeOrderEventHandler();
    const { client, consumer } = setup(handler);

    await consumer.start();
    await consumer.stop();
    await client.deliver(buildMessage(JSON.stringify(buildEvent()), '12'));

    expect(client.stopped).toBe(true);
    expect(handler.attempts).toHaveLength(0);
    expect(client.committed).toHaveLength(0);
  });
});

describe('LiveOrderEventFeed', () => {
  it('distribuye un evento a todos los suscriptores activos', async () => {
    const feed = new LiveOrderEventFeed();
    const first: string[] = [];
    const second: string[] = [];
    const firstSubscriber: OrderEventSubscriber = (event) => {
      first.push(event.eventId);
    };
    const secondSubscriber: OrderEventSubscriber = async (event) => {
      await Promise.resolve();
      second.push(event.eventId);
    };
    feed.subscribe(firstSubscriber);
    feed.subscribe(secondSubscriber);

    await feed.publish(buildEvent({ eventId: 'evt-1' }));
    await feed.publish(buildEvent({ eventId: 'evt-2' }));

    expect(first).toEqual(['evt-1', 'evt-2']);
    expect(second).toEqual(['evt-1', 'evt-2']);
  });

  it('continúa sin suscriptores', async () => {
    const feed = new LiveOrderEventFeed();

    await expect(feed.publish(buildEvent())).resolves.toBeUndefined();
  });

  it('aísla un suscriptor que falla', async () => {
    const feed = new LiveOrderEventFeed();
    const received: string[] = [];
    let failingCalls = 0;
    const failingSubscriber: OrderEventSubscriber = () => {
      failingCalls += 1;
      throw new Error('suscriptor defectuoso');
    };
    feed.subscribe(failingSubscriber);
    feed.subscribe((event) => {
      received.push(event.eventId);
    });

    await expect(
      feed.publish(buildEvent({ eventId: 'evt-1' })),
    ).resolves.toBeUndefined();
    await feed.publish(buildEvent({ eventId: 'evt-2' }));

    expect(failingCalls).toBe(1);
    expect(received).toEqual(['evt-1', 'evt-2']);
  });

  it('deja de entregar después de cancelar la suscripción', async () => {
    const feed = new LiveOrderEventFeed();
    const received: OrderEvent[] = [];
    const subscription = feed.subscribe((event) => {
      received.push(event);
    });

    subscription.unsubscribe();
    await feed.publish(buildEvent());

    expect(received).toHaveLength(0);
  });
});