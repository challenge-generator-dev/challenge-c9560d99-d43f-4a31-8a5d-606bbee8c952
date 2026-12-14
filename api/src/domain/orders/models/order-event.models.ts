export const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'IN_PREPARATION',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface PublishOrderEventCommand {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
}

export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt: string;
}

export interface OrderEventValidationIssue {
  field: 'eventId' | 'orderId' | 'status' | 'version' | 'occurredAt' | 'event';
  message: string;
}

export class OrderEventValidationError extends Error {
  readonly issues: readonly OrderEventValidationIssue[];

  constructor(message: string, issues: readonly OrderEventValidationIssue[] = []) {
    super(message);
    this.name = 'OrderEventValidationError';
    this.issues = issues;
  }
}

export class OrderEventPublicationError extends Error {
  readonly eventId?: string;
  readonly orderId?: string;

  constructor(message: string, eventId?: string, orderId?: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'OrderEventPublicationError';
    this.eventId = eventId;
    this.orderId = orderId;
  }
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isValidEventVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function isIsoUtcTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return false;
  }
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && value.includes('T') && /(?:Z|[+-]\d{2}:\d{2})$/.test(value);
}

export function createOrderEvent(
  command: PublishOrderEventCommand,
  occurredAt: Date = new Date(),
): OrderEvent {
  return {
    eventId: command.eventId,
    orderId: command.orderId,
    status: command.status,
    version: command.version,
    occurredAt: occurredAt.toISOString(),
  };
}