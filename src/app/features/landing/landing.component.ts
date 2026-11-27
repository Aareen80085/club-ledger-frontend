import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  template: `
    <section id="publicLandingView" class="animate-fade-in-up" style="margin-bottom: 40px;">
      <div class="landing-hero-card">
        <div class="landing-badge">
          <i class="fa-solid fa-shield-halved"></i> Institutional Funds Governance System
        </div>
        <h1 class="landing-hero-title">
          Empowering Student Initiatives with Transparent Campus Grants
        </h1>
        <p class="landing-hero-subtitle">
          A unified, secure funds approval portal for university club executives, Dean of Student Affairs governance, and physical bursar cash disbursement.
        </p>

        <div class="landing-cta-group">
          <button type="button" class="btn btn-primary" (click)="goToLogin('student')" style="padding: 12px 24px; font-size: 1rem;">
            <i class="fa-solid fa-graduation-cap"></i> Student Club Officer Portal
          </button>
          <button type="button" class="btn btn-dean" (click)="goToLogin('dean')" style="padding: 12px 24px; font-size: 1rem;">
            <i class="fa-solid fa-building-columns"></i> Dean of Student Affairs
          </button>
          <button type="button" class="btn btn-finance" (click)="goToLogin('finance')" style="padding: 12px 24px; font-size: 1rem;">
            <i class="fa-solid fa-vault"></i> Finance Desk Counter
          </button>
        </div>
      </div>

      <div class="landing-metrics-strip">
        <div class="landing-metric-cell">
          <div class="kpi-number">₹5,00,000+</div>
          <div class="kpi-label">Active Grant Pool Allocation</div>
        </div>
        <div class="landing-metric-cell">
          <div class="kpi-number">100%</div>
          <div class="kpi-label">Atomic Escrow Integrity</div>
        </div>
        <div class="landing-metric-cell">
          <div class="kpi-number">7 Stages</div>
          <div class="kpi-label">Institutional Audit Trail</div>
        </div>
        <div class="landing-metric-cell">
          <div class="kpi-number">&lt; 48h</div>
          <div class="kpi-label">Fast-Track Adjudication</div>
        </div>
      </div>

      <div class="landing-roles-grid">
        <div class="landing-role-card">
          <div class="role-icon-box" style="background:#E8F5E9; color:var(--brand-forest-green);">
            <i class="fa-solid fa-file-pen"></i>
          </div>
          <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:8px;">1. Club Executives</h3>
          <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.5; margin-bottom:14px;">
            Draft comprehensive 6-step event grant proposals with itemized line items, single-venue locks, real-time treasury calculations, and live word-count validation.
          </p>
          <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:14px;">
            Supported clubs: ACM Student Chapter, Robotics Society, Cultural Council, and Social Outreach.
          </div>
          <button type="button" class="btn btn-outline" (click)="goToLogin('student')" style="width:100%; font-size:0.85rem;">
            Sign In as Club Officer <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div class="landing-role-card">
          <div class="role-icon-box" style="background:#E0F2FE; color:var(--brand-dean-navy);">
            <i class="fa-solid fa-building-columns"></i>
          </div>
          <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:8px;">2. Dean of Student Affairs</h3>
          <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.5; margin-bottom:14px;">
            University-wide budget oversight, priority triage, atomic escrow reservation, and official sanctioning of institutional event grants.
          </p>
          <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:14px;">
            Protects semester treasury reserves against budget deficits and double-booking collisions.
          </div>
          <button type="button" class="btn btn-outline" (click)="goToLogin('dean')" style="width:100%; font-size:0.85rem;">
            Open Dean Terminal <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div class="landing-role-card">
          <div class="role-icon-box" style="background:#FEF3C7; color:var(--brand-finance-amber);">
            <i class="fa-solid fa-coins"></i>
          </div>
          <h3 style="font-size:1.15rem; font-weight:700; margin-bottom:8px;">3. Finance &amp; Bursar Desk</h3>
          <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.5; margin-bottom:14px;">
            Physical cashier counter for advance cash or cheque disbursement. Authenticate dynamic 6-digit Handover OTPs and officer credentials.
          </p>
          <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:14px;">
            Prevents phantom withdrawals through cryptographic verification and strict 14-day bill reconciliation.
          </div>
          <button type="button" class="btn btn-outline" (click)="goToLogin('finance')" style="width:100%; font-size:0.85rem;">
            Open Cashier Counter <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <div class="card" style="margin-top:24px; background:var(--card-highlight-bg); border-color:var(--border-accent);">
        <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:12px; display:flex; align-items:center; gap:8px;">
          <i class="fa-solid fa-shield-halved"></i> Robust Campus Governance Safeguards
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:16px;">
          <div>
            <strong style="font-size:0.9rem; color:var(--text-primary); display:block; margin-bottom:4px;">
              <i class="fa-solid fa-lock" style="color:var(--brand-forest-green);"></i> Atomic Escrow Lock
            </strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);">
              Approved funds are immediately locked in escrow. Overdrawing the university semester pool is mathematically prohibited.
            </span>
          </div>
          <div>
            <strong style="font-size:0.9rem; color:var(--text-primary); display:block; margin-bottom:4px;">
              <i class="fa-solid fa-calendar-xmark" style="color:#DC2626;"></i> Single-Venue Lock
            </strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);">
              Prevents concurrent club bookings on the same campus date and auditorium. First approved holds exclusive reservation.
            </span>
          </div>
          <div>
            <strong style="font-size:0.9rem; color:var(--text-primary); display:block; margin-bottom:4px;">
              <i class="fa-solid fa-key" style="color:var(--brand-finance-amber);"></i> Dynamic Handover OTP
            </strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);">
              Cashier requires the live 6-digit cryptographic OTP visible only to the verified club officer at the physical desk.
            </span>
          </div>
          <div>
            <strong style="font-size:0.9rem; color:var(--text-primary); display:block; margin-bottom:4px;">
              <i class="fa-solid fa-receipt" style="color:#7C3AED;"></i> 14-Day Reconciliation
            </strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);">
              Clubs must submit actual expense vouchers post-event. Delinquent clubs are automatically suspended from future grants.
            </span>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:24px;">
        <div class="card-header">
          <div class="card-title"><i class="fa-solid fa-circle-question" style="color:var(--brand-forest-green);"></i> Frequently Asked Questions</div>
        </div>
        <div class="faq-container">
          <details class="faq-item">
            <summary class="faq-summary">Which clubs are eligible to apply for university event grants?</summary>
            <div class="faq-content">
              Any registered student organization with an active faculty mentor and designated student executives (President and Treasurer). Accounts registered as club executives gain access to the 6-step proposal wizard.
            </div>
          </details>
          <details class="faq-item">
            <summary class="faq-summary">How does the Dean escrow commitment prevent budget deficits?</summary>
            <div class="faq-content">
              When the Dean approves a grant proposal, the required sum is immediately reserved from the semester budget pool into dedicated escrow. This guarantees that funds cannot be committed to other proposals before physical disbursement.
            </div>
          </details>
          <details class="faq-item">
            <summary class="faq-summary">Why is there a minimum 50-word requirement on proposal sections?</summary>
            <div class="faq-content">
              To ensure high institutional rigor and transparency, key narrative sections such as Purpose, High-Level Schedule, Planning Milestones, and Operational Risks require substantive, descriptive details before submission.
            </div>
          </details>
          <details class="faq-item">
            <summary class="faq-summary">How does the bursar desk verify grant collection?</summary>
            <div class="faq-content">
              The assigned club treasurer presents their official student identity card along with a dynamic, one-time 6-digit Handover OTP generated upon Dean approval. Once the cashier inputs and verifies this OTP, the physical grant is disbursed.
            </div>
          </details>
        </div>
      </div>
    </section>
  `
})
export class LandingComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async ngOnInit(): Promise<void> {
    const s = await this.auth.refreshSession();
    if (s.username) {
      await this.router.navigateByUrl('/' + s.role.toLowerCase());
    }
  }

  goToLogin(role: 'student' | 'dean' | 'finance'): void {
    this.router.navigate(['/login'], { queryParams: { role } });
  }
}
