import { InjectionToken, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import {
  OrderBoardState,
  OrderEvent,
  OrderRow,
  ReconciliationResult,
  StreamState,
} from '../models/order-board.models';

export interface LiveOrderGateway {
  events(): Observable<OrderEvent>;
  connectionState(): Signal<StreamState>;
  close(): void;
}

export interface OrderEventOptimizer {
  reconcile(state: OrderBoardState, event: OrderEvent): ReconciliationResult;
}

export interface OrderBoardViewModel {
  readonly state: Signal<OrderBoardState>;
  readonly rows: Signal<readonly OrderRow[]>;
  connect(): void;
  disconnect(): void;
}

export const LIVE_ORDER_GATEWAY = new InjectionToken<LiveOrderGateway>(
  'LIVE_ORDER_GATEWAY',
);

export const ORDER_EVENT_OPTIMIZER = new InjectionToken<OrderEventOptimizer>(
  'ORDER_EVENT_OPTIMIZER',
);

export const ORDER_BOARD_VIEW_MODEL = new InjectionToken<OrderBoardViewModel>(
  'ORDER_BOARD_VIEW_MODEL',
);