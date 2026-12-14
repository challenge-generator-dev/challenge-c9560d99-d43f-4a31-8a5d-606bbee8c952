import {
  OrderEvent,
  OrderEventValidationError,
  PublishOrderEventCommand,
} from '../domain/orders/models/order-event.models';
import {
  OrderEventCommands,
  OrderEventPublisher,
} from '../domain/orders/ports/order-event.ports';
import { OrderEventService } from '../application/orders/order-event.service';
import {
  KafkaProducer,
  KafkaProducerRecord,
  KafkaProducerSendResult,
} from '../infrastructure/kafka/kafka.clients';
import { KafkaOrderEventPublisher } from '../infrastructure/kafka/kafka-order-event-publisher';
import { OrderEventPublicationController } from '../infrastructure/http/order-event-publication.controller';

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

function validCommand(
  overrides: Partial<PublishOrderEventCommand> = {},
): PublishOrderEventCommand {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    version: 1,
    ...overrides,
  };
}

function statusCodeOf(response: unknown): number {
  const candidate = response as { statusCode?: number; status?: number };
  return candidate?.statusCode ?? candidate?.status ?? 0;
}

function bodyOf(response: unknown): unknown {
  if (
    typeof response === 'object' &&
    response !== null &&
    'body' in response
  ) {
    return (response as { body: unknown }).body;
  }
  return response;
}

class FakeOrderEventPublisher implements OrderEventPublisher {
  readonly events: OrderEvent[] = [];
  failure?: Error;

  async publish(event: OrderEvent): Promise<void> {
    if (this.failure) {
      throw this.failure;
    }
    this.events.push(event);
  }
}

describe('OrderEventService', () => {
  it('publica una vez un comando válido', async () => {
    const publisher = new FakeOrderEventPublisher();
    const service = new OrderEventService(publisher);

    const accepted = await service.publish(validCommand());

    expect(publisher.events).toHaveLength(1);
    expect(accepted).toEqual(publisher.events[0]);
    expect(accepted).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
    });
    expect(Number.isFinite(Date.parse(accepted.occurredAt))).toBe(true);
  });

  it('rechaza un comando sin orden', async () => {
    const publisher = new FakeOrderEventPublisher();
    const service = new OrderEventService(publisher);

    await expect(
      service.publish(validCommand({ orderId: '   ' })),
    ).rejects.toBeInstanceOf(OrderEventValidationError);
    expect(publisher.events).toHaveLength(0);
  });

  it('rechaza una versión no positiva', async () => {
    const publisher = new FakeOrderEventPublisher();
    const service = new OrderEventService(publisher);

    await expect(
      service.publish(validCommand({ version: 0 })),
    ).rejects.toBeInstanceOf(OrderEventValidationError);
    expect(publisher.events).toHaveLength(0);
  });

  it('propaga el fallo del publicador', async () => {
    const publisher = new FakeOrderEventPublisher();
    publisher.failure = new Error('broker no disponible');
    const service = new OrderEventService(publisher);

    await expect(service.publish(validCommand())).rejects.toThrow(
      'broker no disponible',
    );
  });
});

class FakeKafkaProducer {
  readonly records: KafkaProducerRecord[] = [];
  acknowledged = false;
  failure?: Error;

  async send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult> {
    await new Promise<void>((resolve) => setImmediate(resolve));
    if (this.failure) {
      throw this.failure;
    }
    this.acknowledged = true;
    this.records.push(record);
    return { topic: record.topic, partition: 0, offset: '0' };
  }
}

function buildPublisher(producer: FakeKafkaProducer): KafkaOrderEventPublisher {
  return new KafkaOrderEventPublisher(
    producer as unknown as KafkaProducer,
    { topic: 'orders.events' },
    { acks: -1, idempotent: true, timeoutMs: 5000 },
  );
}

describe('KafkaOrderEventPublisher', () => {
  it('envía el evento con clave de orden y espera el acuse', async () => {
    const producer = new FakeKafkaProducer();
    const publisher = buildPublisher(producer);
    const event = buildEvent();

    await publisher.publish(event);

    expect(producer.acknowledged).toBe(true);
    expect(producer.records).toHaveLength(1);
    const [record] = producer.records;
    expect(record.topic).toBe('orders.events');
    expect(record.key).toBe(event.orderId);
    expect(JSON.parse(record.value)).toEqual(event);
  });

  it('rechaza un evento sin clave de partición', async () => {
    const producer = new FakeKafkaProducer();
    const publisher = buildPublisher(producer);

    await expect(
      publisher.publish(buildEvent({ orderId: '' })),
    ).rejects.toThrow();
    expect(producer.records).toHaveLength(0);
  });

  it('convierte un rechazo del broker en fallo de publicación', async () => {
    const producer = new FakeKafkaProducer();
    const publisher = buildPublisher(producer);
    const failure = new Error('broker no disponible');
    producer.failure = failure;

    let captured: unknown;
    try {
      await publisher.publish(buildEvent());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(Error);
    expect((captured as { cause?: unknown }).cause).toBe(failure);
    expect(producer.records).toHaveLength(0);
  });
});

class FakeOrderEventCommands implements OrderEventCommands {
  readonly received: PublishOrderEventCommand[] = [];
  result: OrderEvent = buildEvent();
  failure?: Error;

  async publish(command: PublishOrderEventCommand): Promise<OrderEvent> {
    this.received.push(command);
    if (this.failure) {
      throw this.failure;
    }
    return this.result;
  }
}

describe('OrderEventPublicationController', () => {
  it('responde aceptación después de publicar', async () => {
    const commands = new FakeOrderEventCommands();
    const controller = new OrderEventPublicationController(commands);

    const response = await controller.publish({
      eventId: 'evt-http-1',
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
    } as never);

    expect(statusCodeOf(response)).toBe(202);
    expect(commands.received).toHaveLength(1);
    expect(commands.received[0]).toMatchObject({
      eventId: 'evt-http-1',
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
    });
    expect(JSON.stringify(bodyOf(response))).toContain('evt-http-1');
  });

  it('rechaza una petición malformada', async () => {
    const commands = new FakeOrderEventCommands();
    const controller = new OrderEventPublicationController(commands);

    const missingStatus = await controller.publish({
      eventId: 'evt-http-2',
      orderId: 'order-2',
      version: 1,
    } as never);
    const invalidJson = await controller.publish('{"eventId":' as never);

    expect(statusCodeOf(missingStatus)).toBe(400);
    expect(statusCodeOf(invalidJson)).toBe(400);
    expect(commands.received).toHaveLength(0);
  });

  it('no convierte un fallo de publicación en aceptación', async () => {
    const commands = new FakeOrderEventCommands();
    commands.failure = new Error('detalle interno sensible');
    const controller = new OrderEventPublicationController(commands);

    const response = await controller.publish({
      eventId: 'evt-http-3',
      orderId: 'order-3',
      status: 'CREATED',
      version: 1,
    } as never);

    expect(statusCodeOf(response)).toBe(503);
    expect(statusCodeOf(response)).not.toBe(202);
    expect(JSON.stringify(bodyOf(response))).not.toContain(
      'detalle interno sensible',
    );
  });
});