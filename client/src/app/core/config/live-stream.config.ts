import { InjectionToken } from '@angular/core';

export interface LiveStreamConfig {
  readonly streamUrl: string;
  readonly initialReconnectDelayMs: number;
  readonly maxReconnectDelayMs: number;
}

export const DEFAULT_LIVE_STREAM_CONFIG: LiveStreamConfig = Object.freeze({
  streamUrl: 'http://localhost:3000/api/orders/events/stream',
  initialReconnectDelayMs: 1_000,
  maxReconnectDelayMs: 15_000,
});

export const LIVE_STREAM_CONFIG = new InjectionToken<LiveStreamConfig>(
  'LIVE_STREAM_CONFIG',
  {
    providedIn: 'root',
    factory: (): LiveStreamConfig => ({
      streamUrl: DEFAULT_LIVE_STREAM_CONFIG.streamUrl,
      initialReconnectDelayMs:
        DEFAULT_LIVE_STREAM_CONFIG.initialReconnectDelayMs,
      maxReconnectDelayMs: DEFAULT_LIVE_STREAM_CONFIG.maxReconnectDelayMs,
    }),
  },
);