import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PortalApiService } from '../../core/services/portal-api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="auth-container animate-fade-in-up" style="max-width:540px; margin:20px auto;">
      <div style="text-align:center; margin-bottom:22px;">
        <h1 style="font-size:1.95rem; font-weight:700; letter-spacing:-0.02em; margin-bottom:6px;">
          {{ activeTitle() }}
        </h1>
        <p class="lead-subtitle" style="margin-bottom:0;">{{ activeSubtitle() }}</p>
      </div>

      <div class="auth-tab-bar" style="margin-top:20px;">
        <button id="tabStudent" type="button" class="auth-tab" [class.active]="activeRole() === 'student'" (click)="selectRole('student')">
          <i class="fa-solid fa-graduation-cap"></i> Club Executive
        </button>
        <button id="tabDean" type="button" class="auth-tab" data-role="dean" [class.active]="activeRole() === 'dean'" (click)="selectRole('dean')">
          <i class="fa-solid fa-building-columns"></i> Dean (Student Affairs)
        </button>
        <button id="tabFinance" type="button" class="auth-tab" data-role="finance" [class.active]="activeRole() === 'finance'" (click)="selectRole('finance')">
          <i class="fa-solid fa-receipt"></i> Finance Desk
        </button>
      </div>

      @if (activeRole() === 'student') {
        <div class="demo-accounts-box" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <strong><i class="fa-solid fa-bolt" style="color:var(--brand-forest-green);"></i> Demo Credentials:</strong><br>
            <code>aareen</code> / <code>password123</code> (ACM President)
          </div>
          <button type="button" class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" (click)="fillDemo('student')">Auto-Fill</button>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-user-check" style="color:var(--brand-forest-green);"></i> Club Executive Access</div>
          </div>
          <form class="form-group" (ngSubmit)="submitStudent('login')">
            <div class="input-field">
              <label>Student Username</label>
              <input name="username" [(ngModel)]="stuUser" required autocomplete="username" placeholder="e.g. aareen">
            </div>
            <div class="input-field">
              <label>Academic Roll Number (for new registration)</label>
              <input name="rollNumber" [(ngModel)]="stuRoll" placeholder="2025CSB001" autocomplete="off">
            </div>
            <div class="input-field">
              <label>Password (at least 8 characters)</label>
              <input name="password" [(ngModel)]="stuPass" type="password" required autocomplete="current-password" placeholder="••••••••">
            </div>
            <div style="display:flex; gap:12px; margin-top:6px;">
              <button type="submit" class="btn btn-primary" style="flex:1;"><i class="fa-solid fa-right-to-bracket"></i> Sign In</button>
              <button type="button" class="btn btn-secondary" style="flex:1;" (click)="submitStudent('register')"><i class="fa-solid fa-user-plus"></i> Register</button>
            </div>
          </form>
        </div>
      }

      @if (activeRole() === 'dean') {
        <div class="demo-accounts-box" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <strong><i class="fa-solid fa-shield-halved" style="color:var(--brand-dean-navy);"></i> Dean Credentials:</strong><br>
            Staff ID: <code>dean</code> | Key: <code>admin123</code>
          </div>
          <button type="button" class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" (click)="fillDemo('dean')">Auto-Fill</button>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title" style="color:var(--brand-dean-navy);">
              <i class="fa-solid fa-building-columns"></i> Dean of Student Affairs Terminal
            </div>
          </div>
          <form class="form-group" (ngSubmit)="submitStaff('DEAN')">
            <div class="input-field">
              <label>Administrator / Dean Staff ID</label>
              <input name="deanUser" [(ngModel)]="deanUser" required autocomplete="username" placeholder="e.g. dean">
            </div>
            <div class="input-field">
              <label>Security Key</label>
              <input name="deanPass" [(ngModel)]="deanPass" type="password" required autocomplete="current-password" placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-dean" style="margin-top:6px; width:100%;">
              <i class="fa-solid fa-lock-open"></i> Access Dean Governance Console
            </button>
          </form>
        </div>
      }

      @if (activeRole() === 'finance') {
        <div class="demo-accounts-box" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <strong><i class="fa-solid fa-receipt" style="color:var(--brand-finance-amber);"></i> Finance Credentials:</strong><br>
            Cashier ID: <code>finance</code> | PIN: <code>store123</code>
          </div>
          <button type="button" class="btn btn-outline" style="padding:5px 10px; font-size:0.78rem;" (click)="fillDemo('finance')">Auto-Fill</button>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title" style="color:var(--brand-finance-amber);">
              <i class="fa-solid fa-vault"></i> University Finance &amp; Bursar Desk
            </div>
          </div>
          <form class="form-group" (ngSubmit)="submitStaff('FINANCE')">
            <div class="input-field">
              <label>Cashier / Officer Staff ID</label>
              <input name="finUser" [(ngModel)]="finUser" required autocomplete="username" placeholder="e.g. finance">
            </div>
            <div class="input-field">
              <label>Treasury Access PIN</label>
              <input name="finPass" [(ngModel)]="finPass" type="password" required autocomplete="current-password" placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-finance" style="margin-top:6px; width:100%;">
              <i class="fa-solid fa-key"></i> Open Treasury Disbursement Terminal
            </button>
          </form>
        </div>
      }
    </div>
  `
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly api = inject(PortalApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly activeRole = signal<'student' | 'dean' | 'finance'>('student');
  stuUser = '';
  stuRoll = '';
  stuPass = '';
  deanUser = '';
  deanPass = '';
  finUser = '';
  finPass = '';

  async ngOnInit(): Promise<void> {
    const roleParam = this.route.snapshot.queryParamMap.get('role');
    if (roleParam === 'student' || roleParam === 'dean' || roleParam === 'finance') {
      this.activeRole.set(roleParam);
    }
    const session = await this.auth.refreshSession();
    if (session.username) {
      await this.router.navigateByUrl('/' + session.role.toLowerCase());
    }
  }

  selectRole(role: 'student' | 'dean' | 'finance'): void {
    this.activeRole.set(role);
    this.api.clearStatus();
  }

  activeTitle(): string {
    const map = {
      student: 'Student Club Grants',
      dean: 'Dean of Student Affairs',
      finance: 'University Finance Desk'
    };
    return map[this.activeRole()];
  }

  activeSubtitle(): string {
    const map = {
      student: 'Club executive grant application and event budget governance',
      dean: 'University budget triage, atomic escrow commitments, and grant adjudication',
      finance: 'Physical cash/cheque disbursement counter and OTP validation'
    };
    return map[this.activeRole()];
  }

  fillDemo(role: 'student' | 'dean' | 'finance'): void {
    if (role === 'student') {
      this.stuUser = 'aareen';
      this.stuPass = 'password123';
    } else if (role === 'dean') {
      this.deanUser = 'dean';
      this.deanPass = 'admin123';
    } else {
      this.finUser = 'finance';
      this.finPass = 'store123';
    }
  }

  async submitStudent(action: 'login' | 'register'): Promise<void> {
    this.api.clearStatus();
    try {
      if (action === 'register') {
        const res = await this.auth.registerStudent(this.stuUser, this.stuPass, this.stuRoll);
        this.api.setStatus(res?.message || 'Registration submitted. Pending Admin/Dean approval before sign-in.', true);
        this.stuUser = '';
        this.stuRoll = '';
        this.stuPass = '';
        return;
      }
      const s = await this.auth.loginStudent(this.stuUser, this.stuPass);
      await this.router.navigateByUrl('/' + s.role.toLowerCase());
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }

  async submitStaff(role: 'DEAN' | 'FINANCE'): Promise<void> {
    this.api.clearStatus();
    try {
      const id = role === 'DEAN' ? this.deanUser : this.finUser;
      const pass = role === 'DEAN' ? this.deanPass : this.finPass;
      const s = await this.auth.loginStaff(id, pass, role);
      await this.router.navigateByUrl('/' + s.role.toLowerCase());
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
