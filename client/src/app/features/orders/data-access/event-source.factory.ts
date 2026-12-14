import { InjectionToken } from '@angular/core';

export interface EventSourceFactory {
  create(url: string): EventSource;
}

export class BrowserEventSourceFactory implements EventSourceFactory {
  create(url: string): EventSource {
    const normalizedUrl = url.trim();

    if (normalizedUrl.length === 0) {
      throw new Error('La URL del flujo de eventos no puede estar vacía.');
    }

    if (typeof EventSource === 'undefined') {
      throw new Error(
        'EventSource no está disponible en el entorno de ejecución actual.',
      );
    }

    return new EventSource(normalizedUrl, { withCredentials: false });
  }
}

export const EVENT_SOURCE_FACTORY = new InjectionToken<EventSourceFactory>(
  'EVENT_SOURCE_FACTORY',
  {
    providedIn: 'root',
    factory: (): EventSourceFactory => new BrowserEventSourceFactory(),
  },
);