export const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'IN_PREPARATION',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type StreamState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

export interface OrderRow {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

export interface OrderBoardState {
  readonly orders: Readonly<Record<string, OrderRow>>;
  readonly connection: StreamState;
  readonly lastError: string | null;
  readonly processedEventIds: readonly string[];
}

export type ReconciliationReason =
  | 'applied'
  | 'duplicate-event'
  | 'stale-version';

export interface ReconciliationResult {
  readonly state: OrderBoardState;
  readonly applied: boolean;
  readonly reason: ReconciliationReason;
}

export const MAX_PROCESSED_EVENT_IDS = 500;

export function createInitialOrderBoardState(): OrderBoardState {
  return {
    orders: {},
    connection: 'disconnected',
    lastError: null,
    processedEventIds: [],
  };
}