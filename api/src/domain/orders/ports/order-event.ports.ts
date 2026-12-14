import { OrderEvent, PublishOrderEventCommand } from '../models/order-event.models';

export const ORDER_EVENT_COMMANDS = Symbol('ORDER_EVENT_COMMANDS');
export const ORDER_EVENT_PUBLISHER = Symbol('ORDER_EVENT_PUBLISHER');
export const ORDER_EVENT_HANDLER = Symbol('ORDER_EVENT_HANDLER');
export const ORDER_EVENT_STREAM = Symbol('ORDER_EVENT_STREAM');

export type OrderEventSubscriber = (event: OrderEvent) => void | Promise<void>;

export interface OrderSubscription {
  readonly id?: string;
  unsubscribe(): void;
}

export interface OrderEventCommands {
  publish(command: PublishOrderEventCommand): Promise<OrderEvent>;
}

export interface OrderEventPublisher {
  publish(event: OrderEvent): Promise<void>;
}

export interface OrderEventHandler {
  handle(event: OrderEvent): Promise<void>;
}

export interface OrderEventStream {
  subscribe(subscriber: OrderEventSubscriber): OrderSubscription;
}