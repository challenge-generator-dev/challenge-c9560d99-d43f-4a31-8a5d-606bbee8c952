// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  Signal,
  inject,
} from '@angular/core';
import {
  OrderBoardState,
  OrderRow,
} from '../../models/order-board.models';
import {
  ORDER_BOARD_VIEW_MODEL,
  OrderBoardViewModel,
} from '../../ports/order-board.ports';

@Component({
  selector: 'app-orders-live-page',
  standalone: true,
  imports: [],
  templateUrl: undefined,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <h1 id="orders-live-title">Órdenes en vivo</h1>
        <p
          class="orders-live__connection"
          data-testid="connection-status"
          role="status"
          aria-live="polite"
          [attr.data-state]="state().connection"
        >
          @switch (state().connection) {
            @case ('connected') {
              Conectado: recibiendo eventos en tiempo real.
            }
            @case ('connecting') {
              Conectando con el canal de eventos…
            }
            @case ('reconnecting') {
              Reconectando… se muestran los últimos datos disponibles.
            }
            @case ('error') {
              Error de conexión: se muestran los últimos datos disponibles.
            }
            @case ('disconnected') {
              Canal de eventos desconectado.
            }
          }
        </p>
        @if (state().lastError !== null) {
          <p
            class="orders-live__error"
            role="status"
            aria-live="polite"
          >
            {{ state().lastError }}
          </p>
        }
      </header>

      @if (rows().length === 0) {
        <p class="orders-live__empty" data-testid="empty-state">
          No hay órdenes para mostrar.
        </p>
      } @else {
        <div class="orders-live__table-wrapper">
          <table class="orders-live__table" data-testid="orders-table">
            <caption>Estado actual de las órdenes</caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Estado</th>
                <th scope="col">Versión</th>
                <th scope="col">Ocurrido en</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.orderId) {
                <tr
                  data-testid="order-row"
                  [attr.data-order-id]="row.orderId"
                >
                  <td>{{ row.orderId }}</td>
                  <td>{{ row.status }}</td>
                  <td>{{ row.version }}</td>
                  <td>
                    <time [attr.datetime]="row.occurredAt">
                      {{ row.occurredAt }}
                    </time>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #172033;
        font-family: system-ui, sans-serif;
      }

      .orders-live {
        max-width: 72rem;
        margin: 0 auto;
        padding: 1.5rem;
      }

      .orders-live__header {
        margin-bottom: 1rem;
      }

      .orders-live__connection {
        margin: 0.5rem 0 0;
        color: #42526b;
      }

      .orders-live__connection[data-state='error'],
      .orders-live__connection[data-state='reconnecting'] {
        color: #8a4b00;
        font-weight: 600;
      }

      .orders-live__error {
        margin: 0.5rem 0 0;
        color: #a32121;
      }

      .orders-live__empty {
        padding: 2rem;
        border: 1px dashed #b8c2d1;
        border-radius: 0.5rem;
        text-align: center;
      }

      .orders-live__table-wrapper {
        overflow-x: auto;
      }

      .orders-live__table {
        width: 100%;
        border-collapse: collapse;
      }

      .orders-live__table caption {
        margin-bottom: 0.5rem;
        text-align: left;
        font-weight: 600;
      }

      .orders-live__table th,
      .orders-live__table td {
        padding: 0.75rem;
        border-bottom: 1px solid #dfe4ec;
        text-align: left;
      }

      .orders-live__table td:nth-child(3) {
        font-variant-numeric: tabular-nums;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersLivePage implements OnInit, OnDestroy {
  readonly viewModel: OrderBoardViewModel = inject(ORDER_BOARD_VIEW_MODEL);
  readonly state: Signal<OrderBoardState> = this.viewModel.state;
  readonly rows: Signal<readonly OrderRow[]> = this.viewModel.rows;
  private started = false;
  private stopped = false;

  ngOnInit(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.viewModel.connect();
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }
}