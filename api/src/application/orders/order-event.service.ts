// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventPublicationError,
  OrderEventValidationError,
  OrderEventValidationIssue,
  PublishOrderEventCommand,
} from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_PUBLISHER,
  OrderEventCommands,
  OrderEventPublisher,
} from '../../domain/orders/ports/order-event.ports';

/**
 * Valida comandos de estado de orden y delega exactamente una publicación.
 * La aceptación del evento implica que el publicador confirmó el envío.
 */
@Injectable()
export class OrderEventService implements OrderEventCommands {
  constructor(
    @Inject(ORDER_EVENT_PUBLISHER) private readonly orderEventPublisher: OrderEventPublisher,
  ) {}

  async publish(command: PublishOrderEventCommand): Promise<OrderEvent> {
    throw new Error('TODO(reto): publish');
  }

  private validate(command: PublishOrderEventCommand): OrderEventValidationIssue[] {
    throw new Error('TODO(reto): validate');
  }
}