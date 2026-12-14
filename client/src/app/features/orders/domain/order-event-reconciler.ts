// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  MAX_PROCESSED_EVENT_IDS,
  OrderBoardState,
  OrderEvent,
  OrderRow,
  ReconciliationResult,
} from '../models/order-board.models';
import { OrderEventOptimizer } from '../ports/order-board.ports';

export class OrderEventReconciler implements OrderEventOptimizer {
  private readonly capacity: number;

  constructor(capacity: number = MAX_PROCESSED_EVENT_IDS) {
    this.capacity = Number.isFinite(capacity)
      ? Math.max(1, Math.floor(capacity))
      : MAX_PROCESSED_EVENT_IDS;
  }

  reconcile(state: OrderBoardState, event: OrderEvent): ReconciliationResult {
    throw new Error('TODO(reto): reconcile');
  }

  private hasValidIdentityAndVersion(event: OrderEvent): boolean {
    throw new Error('TODO(reto): hasValidIdentityAndVersion');
  }
}