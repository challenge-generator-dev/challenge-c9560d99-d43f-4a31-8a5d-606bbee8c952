import { Inject, Injectable, Signal, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import {
  LIVE_STREAM_CONFIG,
  LiveStreamConfig,
} from '../../../core/config/live-stream.config';
import {
  EVENT_SOURCE_FACTORY,
  EventSourceFactory,
} from './event-source.factory';
import {
  ORDER_STATUSES,
  OrderEvent,
  OrderStatus,
  StreamState,
} from '../models/order-board.models';
import { LiveOrderGateway } from '../ports/order-board.ports';

@Injectable({ providedIn: 'root' })
export class SseOrderEventClient implements LiveOrderGateway {
  private readonly eventsSubject = new Subject<OrderEvent>();
  private readonly streamState = signal<StreamState>('disconnected');
  private eventSource: EventSource | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private closed = false;

  constructor(
    @Inject(LIVE_STREAM_CONFIG) private readonly config: LiveStreamConfig,
    @Inject(EVENT_SOURCE_FACTORY)
    private readonly eventSourceFactory: EventSourceFactory,
  ) {
    this.openConnection();
  }

  events(): Observable<OrderEvent> {
    return this.eventsSubject.asObservable();
  }

  connectionState(): Signal<StreamState> {
    return this.streamState.asReadonly();
  }

  close(): void {
    if (this.closed) {
      return;
    }

    this.closed = true;
    this.clearReconnectTimer();

    const source = this.eventSource;
    this.eventSource = null;
    if (source !== null) {
      this.detachSource(source);
    }

    this.streamState.set('disconnected');
    this.eventsSubject.complete();
  }

  private openConnection(): void {
    if (this.closed) {
      return;
    }

    this.clearReconnectTimer();
    this.streamState.set(
      this.reconnectAttempt === 0 ? 'connecting' : 'reconnecting',
    );

    let source: EventSource;
    try {
      source = this.eventSourceFactory.create(this.config.streamUrl);
    } catch (error) {
      console.error(
        '[SseOrderEventClient] No fue posible abrir el canal SSE.',
        error,
      );
      this.scheduleReconnect();
      return;
    }

    this.eventSource = source;

    source.onopen = () => {
      if (this.closed || this.eventSource !== source) {
        return;
      }
      this.reconnectAttempt = 0;
      this.streamState.set('connected');
    };

    source.onmessage = (event: MessageEvent) => {
      if (this.closed || this.eventSource !== source) {
        return;
      }
      this.handleMessage(event.data);
    };

    source.onerror = () => {
      if (this.closed || this.eventSource !== source) {
        return;
      }
      this.handleSourceError(source);
    };
  }

  private handleMessage(data: unknown): void {
    try {
      if (typeof data !== 'string' || data.trim().length === 0) {
        throw new Error('El mensaje no contiene un documento JSON.');
      }

      const parsed: unknown = JSON.parse(data);
      if (!this.isOrderEvent(parsed)) {
        throw new Error('El mensaje no cumple el contrato OrderEvent.');
      }

      this.eventsSubject.next(parsed);
    } catch (error) {
      console.error('[SseOrderEventClient] Mensaje SSE descartado.', error);
    }
  }

  private handleSourceError(source: EventSource): void {
    if (this.eventSource === source) {
      this.eventSource = null;
    }
    this.detachSource(source);

    if (!this.closed) {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.closed || this.reconnectTimer !== null) {
      return;
    }

    const initialDelay = Math.max(0, this.config.initialReconnectDelayMs);
    const maximumDelay = Math.max(
      initialDelay,
      this.config.maxReconnectDelayMs,
    );
    const delay = Math.min(
      maximumDelay,
      initialDelay * Math.pow(2, this.reconnectAttempt),
    );
    this.reconnectAttempt += 1;
    this.streamState.set('reconnecting');

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.openConnection();
    }, delay);
  }

  private detachSource(source: EventSource): void {
    source.onopen = null;
    source.onmessage = null;
    source.onerror = null;
    source.close();
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private isOrderEvent(value: unknown): value is OrderEvent {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    const eventId = candidate['eventId'];
    const orderId = candidate['orderId'];
    const status = candidate['status'];
    const version = candidate['version'];
    const occurredAt = candidate['occurredAt'];

    return (
      typeof eventId === 'string' &&
      eventId.trim().length > 0 &&
      typeof orderId === 'string' &&
      orderId.trim().length > 0 &&
      this.isOrderStatus(status) &&
      typeof version === 'number' &&
      Number.isInteger(version) &&
      version > 0 &&
      typeof occurredAt === 'string' &&
      occurredAt.trim().length > 0 &&
      !Number.isNaN(Date.parse(occurredAt))
    );
  }

  private isOrderStatus(value: unknown): value is OrderStatus {
    return (
      typeof value === 'string' &&
      (ORDER_STATUSES as readonly string[]).includes(value)
    );
  }
}