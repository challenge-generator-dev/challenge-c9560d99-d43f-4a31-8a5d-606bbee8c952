import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventValidationError,
  OrderEventValidationIssue,
  OrderStatus,
  PublishOrderEventCommand,
} from '../../domain/orders/models/order-event.models';

export const SSE_RETRY_MS = 3000;
export const SSE_HEARTBEAT_INTERVAL_MS = 15_000;

export const SSE_RESPONSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};

export interface PublishOrderEventRequestShape {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function collectPublishOrderEventRequestIssues(payload: unknown): OrderEventValidationIssue[] {
  const issues: OrderEventValidationIssue[] = [];
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return [{ field: 'event', message: 'El cuerpo de la petición debe ser un objeto JSON.' }];
  }

  const candidate = payload as Record<string, unknown>;
  if (typeof candidate.eventId !== 'string' || candidate.eventId.trim().length === 0) {
    issues.push({ field: 'eventId', message: 'eventId es obligatorio y debe ser texto no vacío.' });
  }
  if (typeof candidate.orderId !== 'string' || candidate.orderId.trim().length === 0) {
    issues.push({ field: 'orderId', message: 'orderId es obligatorio y debe ser texto no vacío.' });
  }
  if (!isOrderStatus(candidate.status)) {
    issues.push({
      field: 'status',
      message: `status debe ser uno de: ${ORDER_STATUSES.join(', ')}.`,
    });
  }
  if (typeof candidate.version !== 'number' || !Number.isInteger(candidate.version) || candidate.version <= 0) {
    issues.push({ field: 'version', message: 'version debe ser un entero mayor que cero.' });
  }
  return issues;
}

export function validatePublishOrderEventRequest(payload: unknown): OrderEventValidationIssue[] {
  return collectPublishOrderEventRequestIssues(payload);
}

export function isPublishOrderEventRequest(payload: unknown): payload is PublishOrderEventRequest {
  return collectPublishOrderEventRequestIssues(payload).length === 0;
}

export function parsePublishOrderEventRequest(payload: unknown): PublishOrderEventRequest {
  return PublishOrderEventRequest.from(payload);
}

export function toPublishOrderEventCommand(request: PublishOrderEventRequestShape): PublishOrderEventCommand {
  return {
    eventId: request.eventId.trim(),
    orderId: request.orderId.trim(),
    status: request.status,
    version: request.version,
  };
}

/**
 * DTO de entrada de la frontera HTTP. La validación vive aquí para que el
 * controlador solo tenga que traducir el resultado a una respuesta HTTP.
 */
export class PublishOrderEventRequest implements PublishOrderEventRequestShape {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;

  constructor(request: PublishOrderEventRequestShape);
  constructor(eventId: string, orderId: string, status: OrderStatus, version: number);
  constructor(
    requestOrEventId: PublishOrderEventRequestShape | string,
    orderId?: string,
    status?: OrderStatus,
    version?: number,
  ) {
    if (typeof requestOrEventId === 'string') {
      this.eventId = requestOrEventId;
      this.orderId = orderId ?? '';
      this.status = status as OrderStatus;
      this.version = version as number;
      return;
    }
    this.eventId = requestOrEventId.eventId;
    this.orderId = requestOrEventId.orderId;
    this.status = requestOrEventId.status;
    this.version = requestOrEventId.version;
  }

  static from(payload: unknown): PublishOrderEventRequest {
    const issues = collectPublishOrderEventRequestIssues(payload);
    if (issues.length > 0) {
      throw new OrderEventValidationError('La petición de publicación de evento no es válida.', issues);
    }
    const candidate = payload as Record<string, unknown>;
    return new PublishOrderEventRequest({
      eventId: (candidate.eventId as string).trim(),
      orderId: (candidate.orderId as string).trim(),
      status: candidate.status as OrderStatus,
      version: candidate.version as number,
    });
  }

  static validate(payload: unknown): OrderEventValidationIssue[] {
    return collectPublishOrderEventRequestIssues(payload);
  }

  static isValid(payload: unknown): payload is PublishOrderEventRequest {
    return isPublishOrderEventRequest(payload);
  }

  validate(): OrderEventValidationIssue[] {
    return collectPublishOrderEventRequestIssues({
      eventId: this.eventId,
      orderId: this.orderId,
      status: this.status,
      version: this.version,
    });
  }

  isValid(): boolean {
    return this.validate().length === 0;
  }

  toCommand(): PublishOrderEventCommand {
    return toPublishOrderEventCommand(this);
  }

  toPublishOrderEventCommand(): PublishOrderEventCommand {
    return this.toCommand();
  }
}

/** Respuesta JSON explícita; el interceptor HTTP la convierte en status + body. */
export class HttpResponse<TBody = unknown> {
  readonly statusCode: number;
  readonly body: TBody;
  readonly headers?: Record<string, string>;

  constructor(statusCode: number, body: TBody, headers?: Record<string, string>) {
    this.statusCode = statusCode;
    this.body = body;
    this.headers = headers;
  }

  static json<TBody>(body: TBody, statusCode = 200, headers?: Record<string, string>): HttpResponse<TBody> {
    return new HttpResponse(statusCode, body, headers);
  }

  static ok<TBody>(body: TBody): HttpResponse<TBody> {
    return new HttpResponse(200, body);
  }

  static accepted<TBody>(body: TBody): HttpResponse<TBody> {
    return new HttpResponse(202, body);
  }

  static created<TBody>(body: TBody): HttpResponse<TBody> {
    return new HttpResponse(201, body);
  }

  static noContent(): HttpResponse<null> {
    return new HttpResponse(204, null);
  }
}

export class ApiErrorResponse {
  readonly statusCode: number;
  readonly error: string;
  readonly message: string;

  constructor(statusCode: number, error: string, message: string) {
    this.statusCode = statusCode;
    this.error = error;
    this.message = message;
  }

  static of(statusCode: number, error: string, message: string): ApiErrorResponse {
    return new ApiErrorResponse(statusCode, error, message);
  }

  static badRequest(message: string, error = 'Bad Request'): ApiErrorResponse {
    return new ApiErrorResponse(400, error, message);
  }

  static serviceUnavailable(message: string, error = 'Service Unavailable'): ApiErrorResponse {
    return new ApiErrorResponse(503, error, message);
  }
}

/** Abstracción mínima de la petición para observar la desconexión del cliente. */
export interface SseRequest {
  on(event: string, listener: (...args: any[]) => void): unknown;
}

/** Abstracción de respuesta SSE: escritura, cierre y aviso de desconexión. */
export interface SseResponse {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): unknown;
  end(): unknown;
  onClose(listener: () => void): unknown;
}

export interface SseResponseTarget {
  setHeader?(name: string, value: string): unknown;
  write(chunk: string): unknown;
  end(): unknown;
  flushHeaders?(): unknown;
  on?(event: string, listener: (...args: any[]) => void): unknown;
}

/**
 * Adapta la respuesta HTTP concreta (Express/Nest) al contrato SSE sin acoplar
 * el endpoint al framework. La desconexión se puede observar tanto en la
 * petición como en la respuesta.
 */
export class SseResponseAdapter implements SseResponse {
  private readonly closeListeners = new Set<() => void>();
  private closed = false;

  constructor(private readonly target: SseResponseTarget, request?: SseRequest) {
    target.on?.('close', () => this.notifyClosed());
    target.on?.('error', () => this.notifyClosed());
    request?.on('close', () => this.notifyClosed());
  }

  setHeader(name: string, value: string): void {
    if (this.closed) {
      return;
    }
    this.target.setHeader?.(name, value);
  }

  flushHeaders(): void {
    if (!this.closed) {
      this.target.flushHeaders?.();
    }
  }

  write(chunk: string): boolean {
    if (this.closed) {
      return false;
    }
    this.target.write(chunk);
    return true;
  }

  end(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    this.target.end();
  }

  onClose(listener: () => void): void {
    if (this.closed) {
      listener();
      return;
    }
    this.closeListeners.add(listener);
  }

  isClosed(): boolean {
    return this.closed;
  }

  private notifyClosed(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    const listeners = [...this.closeListeners];
    this.closeListeners.clear();
    for (const listener of listeners) {
      try {
        listener();
      } catch {
        // Un oyente de cierre defectuoso no debe romper la limpieza del resto.
      }
    }
  }
}

export function formatSseRetry(retryMs: number = SSE_RETRY_MS): string {
  return `retry: ${retryMs}\n\n`;
}

export function formatSseHeartbeat(timestamp: Date = new Date()): string {
  return `: heartbeat ${timestamp.toISOString()}\n\n`;
}

export function formatSseEvent(event: OrderEvent): string {
  return `id: ${event.eventId}\ndata: ${JSON.stringify(event)}\n\n`;
}