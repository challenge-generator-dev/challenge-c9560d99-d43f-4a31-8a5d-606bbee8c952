import { Controller, Get, Inject, Logger, Req, Res } from '@nestjs/common';
import { OrderEvent } from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_STREAM,
  OrderEventStream,
  OrderSubscription,
} from '../../domain/orders/ports/order-event.ports';
import {
  SSE_HEARTBEAT_INTERVAL_MS,
  SSE_RESPONSE_HEADERS,
  SSE_RETRY_MS,
  SseRequest,
  SseResponseAdapter,
  SseResponseTarget,
  formatSseEvent,
  formatSseHeartbeat,
  formatSseRetry,
} from './order-events.http.models';

/**
 * Proyección HTTP del flujo en vivo. El navegador nunca habla con Kafka: se
 * suscribe al puerto de dominio y recibe cada OrderEvent como mensaje SSE.
 */
@Controller(['orders/events', 'api/orders/events'])
export class OrderEventSseEndpoint {
  private readonly logger = new Logger(OrderEventSseEndpoint.name);

  constructor(@Inject(ORDER_EVENT_STREAM) private readonly eventStream: OrderEventStream) {}

  @Get('stream')
  stream(@Req() request: SseRequest, @Res() response: SseResponseTarget): void {
    const sse = new SseResponseAdapter(response, request);
    this.writeHeaders(sse);

    let subscription: OrderSubscription | undefined;
    let heartbeat: NodeJS.Timeout | undefined;
    let finished = false;

    const close = (reason: string): void => {
      if (finished) {
        return;
      }
      finished = true;

      if (heartbeat !== undefined) {
        clearInterval(heartbeat);
        heartbeat = undefined;
      }
      if (subscription !== undefined) {
        try {
          subscription.unsubscribe();
        } catch (error) {
          this.logger.warn(`No se pudo cancelar la suscripción SSE: ${this.errorMessage(error)}`);
        }
        subscription = undefined;
      }

      sse.end();
      this.logger.debug(`Flujo SSE cerrado: ${reason}.`);
    };

    sse.onClose(() => close('cliente desconectado'));

    try {
      sse.write(formatSseRetry(SSE_RETRY_MS));
      sse.flushHeaders();
    } catch (error) {
      this.logger.warn(`No se pudo iniciar el flujo SSE: ${this.errorMessage(error)}`);
      close('fallo al escribir la cabecera de reintento');
      return;
    }

    if (sse.isClosed()) {
      close('cliente desconectado antes de abrir el flujo');
      return;
    }

    heartbeat = setInterval(() => {
      try {
        if (!sse.write(formatSseHeartbeat())) {
          close('respuesta SSE cerrada durante el heartbeat');
        }
      } catch (error) {
        this.logger.warn(`Fallo al enviar heartbeat SSE: ${this.errorMessage(error)}`);
        close('fallo al enviar heartbeat');
      }
    }, SSE_HEARTBEAT_INTERVAL_MS);
    heartbeat.unref?.();

    try {
      subscription = this.eventStream.subscribe((event) => this.writeEvent(sse, event, close));
      if (finished) {
        subscription.unsubscribe();
        subscription = undefined;
      }
    } catch (error) {
      this.logger.error(`No se pudo suscribir el flujo SSE: ${this.errorMessage(error)}`);
      close('fallo al suscribirse al flujo de eventos');
    }
  }

  private writeHeaders(sse: SseResponseAdapter): void {
    for (const [name, value] of Object.entries(SSE_RESPONSE_HEADERS)) {
      sse.setHeader(name, value);
    }
  }

  private writeEvent(
    sse: SseResponseAdapter,
    event: OrderEvent,
    close: (reason: string) => void,
  ): void {
    try {
      if (!sse.write(formatSseEvent(event))) {
        close('respuesta SSE cerrada durante la entrega');
      }
    } catch (error) {
      this.logger.warn(`No se pudo escribir el evento ${event.eventId} en SSE: ${this.errorMessage(error)}`);
      close('fallo al escribir un evento');
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}