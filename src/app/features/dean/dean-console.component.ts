import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BudgetMetricsView, ProposalView, StudentAccountView } from '../../core/models/portal.models';
import { PortalApiService } from '../../core/services/portal-api.service';
import { formatCategory, formatStatus, statusIconClass } from '../../core/utils/format.utils';
import { DossierModalComponent } from '../shared/dossier-modal.component';
import { GrantAdjudicationModalComponent } from './grant-adjudication-modal.component';
import { UserApprovalsTableComponent } from './user-approvals-table.component';

@Component({
  selector: 'app-dean-console',
  standalone: true,
  imports: [FormsModule, DecimalPipe, UserApprovalsTableComponent, GrantAdjudicationModalComponent, DossierModalComponent],
  template: `
    <div id="deanBoard">
      <div style="margin-bottom:18px;">
        <h1 style="font-size:1.9rem;"><i class="fa-solid fa-building-columns" style="color:var(--brand-dean-navy); margin-right:8px;"></i> Dean of Student Affairs Console</h1>
        <p class="lead-subtitle" style="margin-bottom:16px;">University budget allocation, priority triage, atomic escrow commitments, and grant adjudication.</p>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-icon" style="background:#E0F2FE; color:#0369A1;"><i class="fa-solid fa-vault"></i></div>
          <div>
            <div class="metric-value">₹{{ metrics().totalBudget | number:'1.0-0' }}</div>
            <div class="metric-label">Semester Budget Pool</div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon" style="background:#FEF3C7; color:#B45309;"><i class="fa-solid fa-lock"></i></div>
          <div>
            <div class="metric-value">₹{{ metrics().committedBudget | number:'1.0-0' }}</div>
            <div class="metric-label">Escrow Committed (Approved)</div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon" style="background:#DCFCE7; color:#15803D;"><i class="fa-solid fa-money-bill-transfer"></i></div>
          <div>
            <div class="metric-value">₹{{ metrics().disbursedBudget | number:'1.0-0' }}</div>
            <div class="metric-label">Disbursed Funds</div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon" style="background:#F1F5EE; color:var(--brand-forest-green);"><i class="fa-solid fa-chart-pie"></i></div>
          <div>
            <div class="metric-value">₹{{ metrics().availableBudget | number:'1.0-0' }}</div>
            <div class="metric-label">Available for Approval</div>
          </div>
        </div>
      </div>

      <app-user-approvals-table [users]="users()" (updated)="loadData()" />

      <div class="filter-toolbar">
        <div class="filter-item">
          <label><i class="fa-solid fa-tag"></i> Category:</label>
          <select name="catFilter" [(ngModel)]="catFilter">
            <option value="">All Categories</option>
            <option value="TECHNICAL">Technical Clubs</option>
            <option value="CULTURAL">Cultural Council</option>
            <option value="SPORTS">Sports Committee</option>
            <option value="OUTREACH">Social Outreach</option>
          </select>
        </div>

        <div class="filter-item">
          <label><i class="fa-solid fa-flag"></i> Priority:</label>
          <select name="priFilter" [(ngModel)]="priFilter">
            <option value="">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>

        <div class="filter-item">
          <label><i class="fa-solid fa-list-check"></i> Status:</label>
          <select name="staFilter" [(ngModel)]="staFilter">
            <option value="">All Statuses</option>
            <option value="SUBMITTED">Under Review</option>
            <option value="APPROVED">Approved (Escrow Locked)</option>
            <option value="DISBURSED">Funds Disbursed</option>
            <option value="RECONCILED">Reconciled &amp; Closed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div class="filter-item" style="margin-left:auto;">
          <button type="button" class="btn btn-outline" style="padding:6px 12px; font-size:0.85rem;" (click)="refreshConsole()">
            <i class="fa-solid fa-arrows-rotate"></i> Refresh
          </button>
        </div>
      </div>

      @if (!filteredProposals().length) {
        <div class="card" style="text-align:center; padding:36px; color:var(--text-muted);">
          <i class="fa-solid fa-check-double" style="font-size:30px; display:block; margin-bottom:8px; color:var(--brand-forest-green);"></i>
          No event grant proposals match current filters.
        </div>
      }

      @for (prop of filteredProposals(); track prop.id) {
        <div class="proposal-card">
          <div class="proposal-header">
            <div>
              <h3 class="proposal-title">#{{ prop.id }}: {{ prop.title }}</h3>
              <div class="proposal-meta">
                <span><i class="fa-solid fa-users"></i> {{ prop.clubName }} ({{ prop.clubCategory }})</span>
                <span><i class="fa-solid fa-user-pen"></i> Submitter: {{ prop.submittedByUsername }} ({{ prop.submittedByRoll || 'Student' }})</span>
                <span><i class="fa-solid fa-location-dot"></i> {{ prop.venue }} · {{ prop.eventDate }}</span>
                @if (prop.approvedByName || prop.approvedByStaffId) {
                  <span><i class="fa-solid fa-user-check" style="color:var(--brand-forest-green);"></i> Approved by: <strong>{{ prop.approvedByName || '' }}</strong> ({{ prop.approvedByStaffId || 'dean' }})</span>
                }
                @if (prop.deanSignature) {
                  <span class="badge badge-approved"><i class="fa-solid fa-signature"></i> Digitally Signed</span>
                }
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <select
                [name]="'pri_' + prop.id"
                [ngModel]="prop.priority"
                (ngModelChange)="changePriority(prop, $event)"
                style="padding:5px 8px; font-size:0.85rem; font-weight:600;"
              >
                <option value="HIGH">HIGH Priority</option>
                <option value="MEDIUM">MEDIUM Priority</option>
                <option value="LOW">LOW Priority</option>
              </select>
            </div>
          </div>

          <table class="line-items-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Description</th>
                <th style="text-align:right;">Amount</th>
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

          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:14px; padding-top:12px; border-top:1px solid var(--border-subtle);">
            <span class="badge badge-{{ prop.status.toLowerCase() }}">
              <i [class]="iconFor(prop.status)"></i> {{ fmtStatus(prop.status) }}
            </span>

            <div style="display:flex; gap:8px;">
              @if (prop.status === 'SUBMITTED' || prop.status === 'APPROVED') {
                <button type="button" class="btn btn-primary" style="padding:6px 14px; font-size:0.85rem;" (click)="selectedAdj.set(prop)">
                  <i class="fa-solid fa-sliders"></i> {{ prop.status === 'APPROVED' ? 'Adjust / Adjudicate' : 'Approve & Adjust' }}
                </button>
                <button type="button" class="btn btn-danger" (click)="quickReject(prop)">
                  <i class="fa-solid fa-ban"></i> Reject
                </button>
              }
              <button type="button" class="btn btn-outline" style="padding:6px 12px; font-size:0.85rem;" (click)="selectedDossier.set(prop)">
                <i class="fa-solid fa-file-contract"></i> View Dossier
              </button>
            </div>
          </div>
        </div>
      }

      <app-grant-adjudication-modal
        [proposal]="selectedAdj()"
        [availableBudget]="metrics().availableBudget"
        (closed)="selectedAdj.set(null)"
        (updated)="loadData()"
      />

      <app-dossier-modal [proposal]="selectedDossier()" (closed)="selectedDossier.set(null)" />
    </div>
  `
})
export class DeanConsoleComponent implements OnInit {
  private readonly api = inject(PortalApiService);

  readonly metrics = signal<BudgetMetricsView>({
    totalBudget: 0,
    committedBudget: 0,
    disbursedBudget: 0,
    availableBudget: 0,
    totalProposals: 0,
    approvedProposals: 0,
    disbursedProposals: 0
  });
  readonly proposals = signal<ProposalView[]>([]);
  readonly users = signal<StudentAccountView[]>([]);
  readonly selectedAdj = signal<ProposalView | null>(null);
  readonly selectedDossier = signal<ProposalView | null>(null);

  catFilter = '';
  priFilter = '';
  staFilter = '';

  readonly filteredProposals = computed(() =>
    this.proposals().filter(p => {
      if (this.catFilter && p.clubCategory !== this.catFilter) return false;
      if (this.priFilter && p.priority !== this.priFilter) return false;
      if (this.staFilter && p.status !== this.staFilter) return false;
      return true;
    })
  );

  fmtCategory = formatCategory;
  fmtStatus = formatStatus;
  iconFor = statusIconClass;

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    const [m, p, u] = await Promise.all([
      this.api.getDeanMetrics(),
      this.api.getDeanProposals(),
      this.api.getDeanUsers()
    ]);
    this.metrics.set(m);
    this.proposals.set(p);
    this.users.set(u);
  }

  async refreshConsole(): Promise<void> {
    await this.loadData();
    this.api.setStatus('Dean console refreshed.', true);
  }

  async changePriority(prop: ProposalView, priority: string): Promise<void> {
    try {
      await this.api.updateDeanPriority(prop.id, priority);
      await this.loadData();
      this.api.setStatus(`Priority for proposal #${prop.id} updated to ${priority}.`, true);
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }

  async quickReject(prop: ProposalView): Promise<void> {
    const reason = prompt(`Enter administrative rejection rationale for "${prop.title}":`, 'Budget cap exceeded or non-standard line items.');
    if (reason === null) return;
    try {
      await this.api.rejectDeanProposal(prop.id, reason);
      await this.loadData();
      this.api.setStatus(`Proposal #${prop.id} was rejected.`);
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
