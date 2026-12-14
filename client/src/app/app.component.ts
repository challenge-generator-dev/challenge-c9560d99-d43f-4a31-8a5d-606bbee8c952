import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-shell">
      <header class="app-header">
        <h1 class="app-title">{{ title }}</h1>
      </header>
      <main class="app-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
      margin: 0;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1f2933;
      background-color: #f5f7fa;
    }

    .app-shell {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .app-header {
      padding: 1rem 1.5rem;
      background-color: #1f2933;
      color: #ffffff;
    }

    .app-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .app-content {
      flex: 1;
      padding: 1.5rem;
    }
  `
})
export class AppComponent {
  readonly title = 'Orders Live';
}