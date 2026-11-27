import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { PortalApiService } from './core/services/portal-api.service';
import { ThemeService } from './core/services/theme.service';
import { NavbarComponent } from './features/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar />
    <main class="app-shell">
      <div id="status" role="status" [class.success]="api.statusSuccess()">{{ api.statusMessage() }}</div>
      <router-outlet />
    </main>
  `
})
export class App implements OnInit {
  private readonly auth = inject(AuthService);
  readonly api = inject(PortalApiService);
  // Ensure ThemeService initializes on app boot
  readonly theme = inject(ThemeService);

  async ngOnInit(): Promise<void> {
    await this.auth.refreshSession();
  }
}
