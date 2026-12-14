// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Inject,
  Injectable,
  Signal,
  computed,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import {
  OrderBoardState,
  OrderRow,
  StreamState,
  createInitialOrderBoardState,
} from '../models/order-board.models';
import {
  LIVE_ORDER_GATEWAY,
  ORDER_EVENT_OPTIMIZER,
  LiveOrderGateway,
  OrderBoardViewModel,
  OrderEventOptimizer,
} from '../ports/order-board.ports';

@Injectable({ providedIn: 'root' })
export class OrderBoardStore implements OrderBoardViewModel {
  private readonly boardState = signal<OrderBoardState>(
    createInitialOrderBoardState(),
  );
  private readonly connectionOverride = signal<StreamState | null>(null);
  private readonly streamError = signal<string | null>(null);
  private eventsSubscription: Subscription | null = null;
  private connected = false;

  readonly state: Signal<OrderBoardState> = computed(() => {
    throw new Error('TODO(reto): computed');
  });

  readonly rows: Signal<readonly OrderRow[]> = computed(() =>
    Object.values(this.state().orders).sort((left, right) =>
      left.orderId.localeCompare(right.orderId),
    ),
  );

  constructor(
    @Inject(LIVE_ORDER_GATEWAY) private readonly gateway: LiveOrderGateway,
    @Inject(ORDER_EVENT_OPTIMIZER)
    private readonly optimizer: OrderEventOptimizer,
  ) {}

  connect(): void {
    throw new Error('TODO(reto): connect');
  }

  disconnect(): void {
    throw new Error('TODO(reto): disconnect');
  }

  private errorMessage(error: unknown): string {
    throw new Error('TODO(reto): errorMessage');
  }
}