import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClubView, ProposalView } from '../../core/models/portal.models';
import { AuthService } from '../../core/services/auth.service';
import { PortalApiService } from '../../core/services/portal-api.service';
import { formatCategory, formatStatus, statusIconClass } from '../../core/utils/format.utils';
import { DossierModalComponent } from '../shared/dossier-modal.component';
import { GrantWizardComponent } from './grant-wizard.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [FormsModule, DecimalPipe, GrantWizardComponent, DossierModalComponent],
  template: `
    <div id="studentBoard">
      <div class="executive-hero-bar">
        <div>
          <div class="executive-badge"><i class="fa-solid fa-graduation-cap"></i> Student Affairs Governance Portal</div>
          <h1 style="font-size:1.65rem; font-weight:700; margin:4px 0 2px;">Club Executive Grant Desk</h1>
          <p style="font-size:0.88rem; color:var(--text-secondary); margin:0;">
            Apply for event funding, manage budget escrow, and track Dean of Student Affairs approvals.
          </p>
        </div>
        <div class="view-switcher-group">
          <button type="button" class="view-switch-btn" [class.active]="activeView() === 'proposals'" (click)="activeView.set('proposals')">
            <i class="fa-solid fa-layer-group"></i> Proposals Feed ({{ proposals().length }})
          </button>
          <button type="button" class="view-switch-btn" [class.active]="activeView() === 'wizard'" (click)="activeView.set('wizard')">
            <i class="fa-solid fa-plus-circle"></i> Apply for Event Grant
          </button>
        </div>
      </div>

      @if (activeView() === 'proposals') {
        <div class="dashboard-layout">
          <aside style="display:grid; gap:20px;">
            <div class="card">
              <div class="card-header">
                <div class="card-title"><i class="fa-solid fa-id-card-clip" style="color:var(--brand-forest-green);"></i> Club Executive Credentials</div>
              </div>
              <div style="font-size:0.9rem; display:grid; gap:8px;">
                <div><i class="fa-solid fa-id-badge" style="color:var(--brand-forest-green); width:20px;"></i> <strong>User:</strong> {{ auth.session().username }} ({{ auth.session().rollNumber || '2025CSB001' }})</div>
                <div><i class="fa-solid fa-building-columns" style="color:var(--brand-forest-green); width:20px;"></i> <strong>Cohort:</strong> <span class="badge badge-club">{{ auth.session().cohort || 'General' }}</span></div>
                <div style="margin-top:4px; padding-top:6px; border-top:1px dashed var(--border-subtle);">
                  @if (auth.session().offices?.length) {
                    @for (o of auth.session().offices; track o.clubCode) {
                      <div><i class="fa-solid fa-award" style="color:var(--brand-forest-green);"></i> <strong>{{ o.clubName }}</strong> [{{ o.role }}]</div>
                    }
                  } @else {
                    <div><i class="fa-solid fa-user"></i> General Student Member</div>
                  }
                </div>
                <div style="margin-top:4px;"><span class="badge badge-approved"><i class="fa-solid fa-circle-check"></i> Eligible for Grants</span></div>
              </div>
            </div>

            <div class="card" style="background: linear-gradient(135deg, #FAFDF9 0%, #EFF6ED 100%); border-color: #C8DEC4;">
              <div style="font-size:1.05rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:6px; display:flex; align-items:center; gap:8px;">
                <i class="fa-solid fa-coins"></i> Need Event Funding?
              </div>
              <p style="font-size:0.84rem; color:var(--text-secondary); line-height:1.45; margin:0 0 14px;">
                Host hackathons, technical workshops, industry keynotes, or cultural fests with university financial grants.
              </p>
              <button type="button" class="btn btn-primary" style="width:100%; justify-content:center;" (click)="activeView.set('wizard')">
                <i class="fa-solid fa-arrow-right"></i> Open Grant Application Wizard
              </button>
            </div>

            <div class="card">
              <div class="card-header">
                <div class="card-title" style="font-size:0.88rem;"><i class="fa-solid fa-lightbulb" style="color:#B45309;"></i> Grant Approval Checklist</div>
              </div>
              <ul style="font-size:0.82rem; color:var(--text-secondary); margin:0; padding-left:18px; line-height:1.6; display:grid; gap:4px;">
                <li><strong>Advance Notice:</strong> Submit at least 10-14 days prior to your proposed date.</li>
                <li><strong>Itemized Quotes:</strong> Attach realistic line items for catering, prizes, and honorariums.</li>
                <li><strong>Single Venue Lock:</strong> Ensure the hall is not already reserved by another club on that day.</li>
                <li><strong>Reconciliation:</strong> Bills from prior events must be settled within 14 days of disbursement.</li>
              </ul>
            </div>
          </aside>

          <section>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
              <h2 style="font-size:1.35rem; font-weight:700; margin:0;">Active Campus Grant Proposals</h2>
              <button type="button" class="btn btn-outline" style="font-size:0.84rem; padding:6px 12px;" (click)="activeView.set('wizard')">
                <i class="fa-solid fa-plus"></i> New Application
              </button>
            </div>

            <div class="search-card">
              <div class="search-input-wrapper">
                <span class="search-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
                <input
                  class="search-input"
                  type="search"
                  [(ngModel)]="searchQuery"
                  placeholder="Search proposals by event title, hosting club, or campus venue..."
                  autocomplete="off"
                >
              </div>
              <div style="font-size:0.82rem; color:var(--text-muted); margin-top:6px; padding-left:36px;">
                Showing {{ filteredProposals().length }} of {{ proposals().length }} event grant proposals
              </div>
            </div>

            @if (!filteredProposals().length) {
              <div class="card" style="text-align:center; padding:36px; color:var(--text-muted);">
                <i class="fa-solid fa-folder-open" style="font-size:32px; margin-bottom:10px; display:block;"></i>
                No club event grant proposals found.
              </div>
            }

            @for (prop of filteredProposals(); track prop.id) {
              <div class="proposal-card">
                <div class="proposal-header">
                  <div>
                    <h3 class="proposal-title">#{{ prop.id }}: {{ prop.title }}</h3>
                    <div class="proposal-meta">
                      <span><i class="fa-solid fa-users"></i> {{ prop.clubName }} ({{ prop.clubCategory }})</span>
                      <span><i class="fa-solid fa-user-pen"></i> {{ prop.submittedByUsername }} ({{ prop.submittedByRoll || 'Student' }})</span>
                      <span><i class="fa-solid fa-location-dot"></i> {{ prop.venue }} · {{ prop.eventDate }}</span>
                    </div>
                  </div>
                  <span class="badge badge-{{ prop.status.toLowerCase() }}">
                    <i [class]="iconFor(prop.status)"></i> {{ fmtStatus(prop.status) }}
                  </span>
                </div>

                <p style="font-size:0.9rem; color:var(--text-secondary); margin:0 0 12px;">
                  {{ prop.purpose || prop.description || '' }}
                </p>

                <table class="line-items-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Item Purpose</th>
                      <th style="text-align:right;">Estimate</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (i of prop.items; track i.id) {
                      <tr>
                        <td><span class="badge badge-roll">{{ fmtCategory(i.category) }}</span></td>
                        <td>{{ i.description }}</td>
                        <td style="text-align:right; font-weight:600;">₹{{ i.amount | number:'1.0-0' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>

                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding-top:10px; border-top:1px solid var(--border-subtle);">
                  <div style="font-size:0.9rem;">
                    Requested: <strong>₹{{ prop.requestedAmount | number:'1.0-0' }}</strong>
                    @if (prop.approvedAmount) {
                      · Approved Grant: <strong style="color:var(--brand-forest-green); font-size:1.05rem;">₹{{ prop.approvedAmount | number:'1.0-0' }}</strong>
                    }
                    @if (prop.approvedByName || prop.approvedByStaffId) {
                      <span style="margin-left:8px; font-size:0.82rem; color:var(--text-secondary);">
                        <i class="fa-solid fa-user-check" style="color:var(--brand-forest-green);"></i>
                        Approved by: <strong>{{ prop.approvedByName || '' }}</strong> ({{ prop.approvedByStaffId || 'dean' }})
                      </span>
                    }
                    @if (prop.deanSignature) {
                      <span class="badge badge-approved" style="margin-left:6px;"><i class="fa-solid fa-signature"></i> Signed</span>
                    }
                  </div>
                  <span class="badge badge-{{ prop.priority.toLowerCase() }}"><i class="fa-solid fa-flag"></i> {{ prop.priority }} Priority</span>
                </div>

                @if (prop.handoverOtp) {
                  <div class="otp-handover-box">
                    <div>
                      <strong style="color:#92400E; font-size:0.9rem; display:block;"><i class="fa-solid fa-key"></i> Finance Counter Handover OTP</strong>
                      <span style="font-size:0.82rem; color:#B45309;">Present this code &amp; your student ID at the Bursar Desk to collect funds.</span>
                    </div>
                    <div class="otp-code">{{ prop.handoverOtp }}</div>
                  </div>
                }

                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:12px;">
                  <button type="button" class="btn btn-outline" style="font-size:0.85rem; padding:6px 12px;" (click)="selectedDossier.set(prop)">
                    <i class="fa-solid fa-file-contract"></i> View Official Dossier
                  </button>
                  @if (prop.status === 'DISBURSED' && prop.submittedByUsername === auth.session().username) {
                    <button type="button" class="btn btn-secondary" style="font-size:0.85rem;" (click)="reconcile(prop)">
                      <i class="fa-solid fa-file-invoice-dollar"></i> Submit Post-Event Reconciliation
                    </button>
                  }
                </div>
              </div>
            }
          </section>
        </div>
      } @else {
        <app-grant-wizard
          [clubs]="clubs()"
          (cancelled)="activeView.set('proposals')"
          (submitted)="onProposalSubmitted()"
        />
      }

      <app-dossier-modal [proposal]="selectedDossier()" (closed)="selectedDossier.set(null)" />
    </div>
  `
})
export class StudentDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(PortalApiService);

  readonly activeView = signal<'proposals' | 'wizard'>('proposals');
  readonly proposals = signal<ProposalView[]>([]);
  readonly clubs = signal<ClubView[]>([]);
  readonly selectedDossier = signal<ProposalView | null>(null);
  searchQuery = '';

  readonly filteredProposals = computed(() => {
    const q = this.searchQuery.trim().toLowerCase();
    return this.proposals().filter(
      p => !q || `${p.title} ${p.clubName} ${p.venue} ${p.purpose || ''}`.toLowerCase().includes(q)
    );
  });

  fmtCategory = formatCategory;
  fmtStatus = formatStatus;
  iconFor = statusIconClass;

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    const [clubs, proposals] = await Promise.all([this.api.getClubs(), this.api.getProposals()]);
    this.clubs.set(clubs);
    this.proposals.set(proposals);
  }

  async onProposalSubmitted(): Promise<void> {
    this.activeView.set('proposals');
    await this.loadData();
  }

  async reconcile(prop: ProposalView): Promise<void> {
    const attStr = prompt('Enter actual student attendance count:', String(prop.expectedAttendees || 50));
    if (!attStr) return;
    const summary = prompt('Enter final bill/invoice summary:', 'All invoices verified against allocated grant.');
    if (!summary) return;
    try {
      await this.api.reconcileProposal(prop.id, parseInt(attStr, 10) || 50, summary);
      this.api.setStatus(`Proposal #${prop.id} reconciled & closed. Club standing restored.`, true);
      await this.loadData();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
