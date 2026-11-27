import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { PortalApiService } from '../../core/services/portal-api.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="top-nav">
      <a routerLink="/" class="brand-logo" style="text-decoration:none;">
        <span class="brand-icon"><i class="fa-solid fa-coins"></i></span>
        <span>Campus Club Grants &amp; Budget Approval</span>
      </a>
      <div class="nav-actions">
        <button
          id="themeToggleBtn"
          type="button"
          class="btn btn-outline"
          style="padding:6px 12px; font-size:0.85rem; border-radius:20px;"
          [attr.aria-label]="themeService.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          (click)="themeService.toggleTheme()"
        >
          @if (themeService.theme() === 'dark') {
            <i class="fa-solid fa-sun" style="color:#FBBF24;"></i>
            <span>Light</span>
          } @else {
            <i class="fa-solid fa-moon"></i>
            <span>Dark</span>
          }
        </button>

        @if (!auth.isAuthenticated()) {
          <a id="navSignInBtn" routerLink="/login" class="btn btn-primary" style="padding:6px 14px; font-size:0.85rem;">
            <i class="fa-solid fa-right-to-bracket"></i> Sign In
          </a>
        } @else {
          <div id="userBadge" style="display:flex; align-items:center; gap:12px;">
            <span id="roleIndicator">
              @if (auth.session().role === 'DEAN') {
                <span class="badge" style="background:#E0F2FE; color:#0369A1; font-weight:700;">
                  <i class="fa-solid fa-building-columns"></i> Dean (Student Affairs)
                </span>
              } @else if (auth.session().role === 'FINANCE') {
                <span class="badge" style="background:#FEF3C7; color:#B45309; font-weight:700;">
                  <i class="fa-solid fa-vault"></i> Finance &amp; Bursar
                </span>
              } @else {
                <span class="badge badge-roll">
                  <i class="fa-solid fa-graduation-cap"></i> {{ auth.session().rollNumber || 'Student' }}
                </span>
              }
            </span>
            <span id="who" style="font-weight:600; font-size:0.92rem;">
              {{ auth.session().fullName || auth.session().username }}
            </span>
            <button id="logout" type="button" class="btn btn-outline" style="padding:6px 12px; font-size:0.85rem;" (click)="onLogout()">
              <i class="fa-solid fa-right-from-bracket"></i> Sign Out
            </button>
          </div>
        }
      </div>
    </header>
  `
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly themeService = inject(ThemeService);
  private readonly api = inject(PortalApiService);
  private readonly router = inject(Router);

  async onLogout(): Promise<void> {
    this.api.clearStatus();
    await this.auth.logout();
    await this.router.navigateByUrl('/');
  }
}
