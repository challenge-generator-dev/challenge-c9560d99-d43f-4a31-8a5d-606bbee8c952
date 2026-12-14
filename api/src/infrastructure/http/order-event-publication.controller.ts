// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Body,
  CallHandler,
  Controller,
  ExecutionContext,
  HttpCode,
  HttpException,
  Inject,
  Injectable,
  NestInterceptor,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventValidationError,
  PublishOrderEventCommand,
} from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_COMMANDS,
  OrderEventCommands,
} from '../../domain/orders/ports/order-event.ports';
import {
  ApiErrorResponse,
  HttpResponse,
  PublishOrderEventRequest,
} from './order-events.http.models';

interface HttpResponseEnvelope {
  statusCode: number;
  body: unknown;
}

@Injectable()
class HttpResponseEnvelopeInterceptor implements NestInterceptor<unknown, unknown> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const response = context
      .switchToHttp()
      .getResponse<{ status(statusCode: number): unknown }>();

    return next.handle().pipe(
      map((payload) => {
        if (payload === null || typeof payload !== 'object') {
          return payload;
        }

        const candidate = payload as Partial<HttpResponseEnvelope>;

        if (
          typeof candidate.statusCode !== 'number' ||
          !('body' in candidate)
        ) {
          return payload;
        }

        if (candidate.statusCode < 200 || candidate.statusCode >= 300) {
          throw new HttpException(
            candidate.body as Record<string, unknown>,
            candidate.statusCode,
          );
        }

        response.status(candidate.statusCode);
        return candidate.body;
      }),
    );
  }
}

@Controller('orders/events')
@UseInterceptors(HttpResponseEnvelopeInterceptor)
export class OrderEventPublicationController {
  constructor(
    @Inject(ORDER_EVENT_COMMANDS)
    private readonly commands: OrderEventCommands,
  ) {}

  @Post()
  @HttpCode(202)
  async publish(
    @Body() request: PublishOrderEventRequest,
  ): Promise<HttpResponse> {
    throw new Error('TODO(reto): publish');
  }
}