import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  OrderEventPublicationError,
  OrderEventValidationError,
} from '../../domain/orders/models/order-event.models';
import { KafkaTopicConfigurationError } from '../../domain/messaging/models/kafka-settings.models';
import { ApiErrorResponse } from './order-events.http.models';

interface NormalizedApiError {
  statusCode: number;
  error: string;
  message: string;
  logLevel: 'warn' | 'error';
}

const HTTP_ERROR_LABELS: Readonly<Record<number, string>> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  409: 'Conflict',
  413: 'Payload Too Large',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

/**
 * Normaliza cualquier fallo al contrato ApiErrorResponse. La causa completa
 * queda en el log del servidor; el cliente nunca recibe stack traces ni
 * detalles de infraestructura.
 */
@Catch()
export class ApiHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiHttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request | undefined>();
    const response = context.getResponse<Response | undefined>();
    const normalized = this.normalize(exception);
    const method = request?.method ?? 'HTTP';
    const url = request?.originalUrl ?? request?.url ?? '';
    const logLine = `${method} ${url} -> ${normalized.statusCode} ${normalized.error}: ${this.describe(exception)}`;

    if (normalized.logLevel === 'error') {
      this.logger.error(logLine, exception instanceof Error ? exception.stack : undefined);
    } else {
      this.logger.warn(logLine);
    }

    if (!response || typeof response.status !== 'function' || response.headersSent) {
      return;
    }

    const body: ApiErrorResponse = {
      statusCode: normalized.statusCode,
      error: normalized.error,
      message: normalized.message,
    };
    response.status(normalized.statusCode).json(body);
  }

  private normalize(exception: unknown): NormalizedApiError {
    if (exception instanceof OrderEventValidationError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: this.labelFor(HttpStatus.BAD_REQUEST),
        message: this.validationMessage(exception),
        logLevel: 'warn',
      };
    }

    if (exception instanceof KafkaTopicConfigurationError) {
      return {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: this.labelFor(HttpStatus.SERVICE_UNAVAILABLE),
        message: 'La mensajería de eventos no está disponible en este momento.',
        logLevel: 'error',
      };
    }

    if (exception instanceof OrderEventPublicationError) {
      return {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: this.labelFor(HttpStatus.SERVICE_UNAVAILABLE),
        message: 'No fue posible publicar el evento en este momento.',
        logLevel: 'error',
      };
    }

    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    const clientStatus = this.readClientErrorStatus(exception);
    if (clientStatus !== null) {
      return {
        statusCode: clientStatus,
        error: this.labelFor(clientStatus),
        message: this.isMalformedJson(exception)
          ? 'El cuerpo de la petición no es un JSON válido.'
          : this.defaultMessage(clientStatus),
        logLevel: 'warn',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: this.labelFor(HttpStatus.INTERNAL_SERVER_ERROR),
      message: this.defaultMessage(HttpStatus.INTERNAL_SERVER_ERROR),
      logLevel: 'error',
    };
  }

  private fromHttpException(exception: HttpException): NormalizedApiError {
    const statusCode = exception.getStatus();
    const payload = exception.getResponse();
    const logLevel = statusCode >= 500 ? 'error' : 'warn';

    if (this.isApiErrorResponse(payload)) {
      return { statusCode, error: payload.error, message: payload.message, logLevel };
    }

    const extracted = this.extractHttpMessage(payload);
    return {
      statusCode,
      error: this.extractErrorLabel(payload) ?? this.labelFor(statusCode),
      message: statusCode >= 500 ? this.defaultMessage(statusCode) : extracted ?? this.defaultMessage(statusCode),
      logLevel,
    };
  }

  private validationMessage(error: OrderEventValidationError): string {
    const details = error.issues
      .map((issue) => `${issue.field}: ${issue.message}`)
      .filter((detail) => detail.trim().length > 0);
    if (details.length === 0) {
      return 'La petición no es válida.';
    }
    return `La petición no es válida (${details.join('; ')}).`;
  }

  private isApiErrorResponse(payload: unknown): payload is ApiErrorResponse {
    if (!payload || typeof payload !== 'object') {
      return false;
    }
    const candidate = payload as Partial<ApiErrorResponse>;
    return (
      typeof candidate.statusCode === 'number' &&
      typeof candidate.error === 'string' &&
      typeof candidate.message === 'string'
    );
  }

  private extractHttpMessage(payload: unknown): string | undefined {
    if (typeof payload === 'string' && payload.trim().length > 0) {
      return payload.trim();
    }
    if (!payload || typeof payload !== 'object') {
      return undefined;
    }
    const message = (payload as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message.trim();
    }
    if (Array.isArray(message)) {
      const details = message.filter(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      );
      if (details.length > 0) {
        return details.join('; ');
      }
    }
    return undefined;
  }

  private extractErrorLabel(payload: unknown): string | undefined {
    if (!payload || typeof payload !== 'object') {
      return undefined;
    }
    const error = (payload as { error?: unknown }).error;
    return typeof error === 'string' && error.trim().length > 0 ? error.trim() : undefined;
  }

  private readClientErrorStatus(exception: unknown): number | null {
    if (!exception || typeof exception !== 'object') {
      return null;
    }
    const candidate = exception as { status?: unknown; statusCode?: unknown };
    const raw = typeof candidate.status === 'number' ? candidate.status : candidate.statusCode;
    if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 400 || raw > 499) {
      return null;
    }
    return raw;
  }

  private isMalformedJson(exception: unknown): boolean {
    if (!exception || typeof exception !== 'object') {
      return false;
    }
    const candidate = exception as { type?: unknown };
    return typeof candidate.type === 'string' && candidate.type === 'entity.parse.failed';
  }

  private labelFor(statusCode: number): string {
    return HTTP_ERROR_LABELS[statusCode] ?? 'Error';
  }

  private defaultMessage(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'La petición no es válida.';
      case HttpStatus.UNAUTHORIZED:
        return 'La petición no está autenticada.';
      case HttpStatus.FORBIDDEN:
        return 'No tienes permisos para realizar esta operación.';
      case HttpStatus.NOT_FOUND:
        return 'El recurso solicitado no existe.';
      case HttpStatus.PAYLOAD_TOO_LARGE:
        return 'El cuerpo de la petición supera el tamaño permitido.';
      case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
        return 'El tipo de contenido de la petición no está soportado.';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'La petición no pudo procesarse con los datos enviados.';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Se superó el límite de peticiones. Intenta más tarde.';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'El servicio no está disponible en este momento.';
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return 'Ocurrió un error interno al procesar la solicitud.';
      default:
        return statusCode >= 500
          ? 'Ocurrió un error interno al procesar la solicitud.'
          : 'No fue posible procesar la petición.';
    }
  }

  private describe(exception: unknown): string {
    if (exception instanceof Error) {
      return `${exception.name}: ${exception.message}`;
    }
    return typeof exception === 'string' ? exception : 'Error no identificado';
  }
}