// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable, Logger } from '@nestjs/common';
import { OrderEvent } from '../../domain/orders/models/order-event.models';
import {
  OrderEventHandler,
  OrderEventStream,
  OrderEventSubscriber,
  OrderSubscription,
} from '../../domain/orders/ports/order-event.ports';

@Injectable()
export class LiveOrderEventFeed implements OrderEventHandler, OrderEventStream {
  private readonly logger = new Logger(LiveOrderEventFeed.name);
  private readonly subscribers = new Map<string, OrderEventSubscriber>();
  private sequence = 0;

  async handle(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): handle');
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  subscribe(subscriber: OrderEventSubscriber): OrderSubscription {
    throw new Error('TODO(reto): subscribe');
  }

  private errorMessage(error: unknown): string {
    throw new Error('TODO(reto): errorMessage');
  }
}