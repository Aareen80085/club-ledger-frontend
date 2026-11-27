import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { ProposalView } from '../../core/models/portal.models';
import { formatCategory } from '../../core/utils/format.utils';

@Component({
  selector: 'app-dossier-modal',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    @if (proposal) {
      <div id="proposalDossierModal" class="modal-backdrop open" (click)="onBackdropClick($event)">
        <div class="modal-box">
          <div class="modal-header">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="background:var(--brand-forest-green); color:#FFF; width:40px; height:40px; border-radius:8px; display:grid; place-items:center; font-size:19px;">
                <i class="fa-solid fa-file-signature"></i>
              </span>
              <div>
                <h3 id="dossierModalTitle" style="font-size:1.18rem; font-weight:700; margin:0;">{{ proposal.title }}</h3>
                <span id="dossierModalSubtitle" style="font-size:0.83rem; color:var(--text-muted);">
                  {{ proposal.clubName }} · Ref #{{ proposal.id }} · Submitted {{ proposal.submittedDate || 'Recently' }}
                </span>
              </div>
            </div>
            <button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.85rem;" (click)="closed.emit()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div class="modal-body">
            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-heading"></i> 1. Header &amp; Approval Ask</div>
              <div class="dossier-pill-grid">
                <div class="dossier-pill"><strong>Event Title</strong>{{ proposal.title }}</div>
                <div class="dossier-pill"><strong>Hosting Club</strong>{{ proposal.clubName }} ({{ proposal.clubCategory }})</div>
                <div class="dossier-pill"><strong>Submitted By</strong>{{ proposal.submittedByUsername }} · Roll: {{ proposal.submittedByRoll || 'N/A' }}</div>
                <div class="dossier-pill"><strong>Date Submitted</strong>{{ proposal.submittedDate || 'N/A' }}</div>
                <div class="dossier-pill"><strong>Decision Requested</strong><span style="color:var(--brand-forest-green); font-weight:600;">{{ proposal.decisionRequested || 'Budget Grant & Venue Auth' }}</span></div>
                <div class="dossier-pill"><strong>Approval Deadline</strong>{{ proposal.approvalDeadline || 'Prior to event date' }}</div>
                <div class="dossier-pill">
                  <strong>Priority &amp; Status</strong>
                  <span class="badge badge-{{ proposal.priority.toLowerCase() }}">{{ proposal.priority }}</span>
                  <span class="badge badge-{{ proposal.status.toLowerCase() }}" style="margin-left:4px;">{{ proposal.status }}</span>
                </div>
                @if (proposal.approvedByName || proposal.approvedByStaffId) {
                  <div class="dossier-pill"><strong>Approved By</strong>{{ proposal.approvedByName || 'Dean' }} ({{ proposal.approvedByStaffId || 'dean' }})</div>
                }
              </div>
            </div>

            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-bullseye"></i> 2. Purpose &amp; Objectives</div>
              <div style="margin-bottom:12px;">
                <strong style="font-size:0.82rem; color:var(--text-muted); display:block; text-transform:uppercase;">Core Rationale &amp; Purpose</strong>
                <p style="font-size:0.92rem; margin:4px 0 0; line-height:1.5;">{{ proposal.purpose || proposal.description || 'N/A' }}</p>
              </div>
              <div class="dossier-pill-grid">
                <div class="dossier-pill"><strong>Target Audience</strong>{{ proposal.targetAudience || 'Campus Students' }}</div>
                <div class="dossier-pill"><strong>Expected Attendance</strong>~{{ proposal.expectedAttendees || 50 }} attendees</div>
                <div class="dossier-pill" style="grid-column: span 2;"><strong>Measurable Success Goals / KPIs</strong>{{ proposal.successGoals || 'Full participant turnout and delivery of key learning milestones.' }}</div>
              </div>
            </div>

            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-map-location-dot"></i> 3. Concept, Date &amp; Venue</div>
              <div class="dossier-pill-grid" style="margin-bottom:12px;">
                <div class="dossier-pill"><strong>Event Format</strong>{{ proposal.eventFormat || 'IN_PERSON' }}</div>
                <div class="dossier-pill"><strong>Event Theme / Track</strong>{{ proposal.eventTheme || proposal.title }}</div>
                <div class="dossier-pill"><strong>Event Date &amp; Time</strong>{{ proposal.eventDate }} · {{ proposal.eventTime || '09:00 AM - 05:00 PM' }}</div>
                <div class="dossier-pill"><strong>Allocated Venue</strong>{{ proposal.venue }}</div>
              </div>
              <div>
                <strong style="font-size:0.82rem; color:var(--text-muted); display:block; text-transform:uppercase;">High-Level Schedule / Agenda</strong>
                <p style="font-size:0.9rem; margin:6px 0 0; background:var(--bg-subtle); color:var(--text-primary); padding:12px; border-radius:8px; border:1px solid var(--border-subtle); line-height:1.55;">
                  {{ proposal.highLevelSchedule || 'Schedule to be coordinated with campus timetable and speakers.' }}
                </p>
              </div>
            </div>

            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-timeline"></i> 4. Scope, Owners &amp; Timeline</div>
              <div style="display:grid; gap:10px;">
                <div>
                  <strong style="font-size:0.82rem; color:var(--text-muted); text-transform:uppercase;">Key Deliverables</strong>
                  <p style="font-size:0.9rem; margin:2px 0 0;">{{ proposal.keyDeliverables || 'Event badges, kits, competition problem statements, and final report.' }}</p>
                </div>
                <div>
                  <strong style="font-size:0.82rem; color:var(--text-muted); text-transform:uppercase;">Team &amp; Vendor Responsibilities</strong>
                  <p style="font-size:0.9rem; margin:2px 0 0;">{{ proposal.teamResponsibilities || 'Executive committee assigned to technical operations, logistics, catering, and guest coordination.' }}</p>
                </div>
                <div>
                  <strong style="font-size:0.82rem; color:var(--text-muted); text-transform:uppercase;">Planning Milestones Leading to Event Day</strong>
                  <p style="font-size:0.9rem; margin:2px 0 0;">{{ proposal.planningMilestones || 'T-14: Venue lock; T-7: Guest confirm; T-2: Kit distribution; Event day: Live execution.' }}</p>
                </div>
              </div>
            </div>

            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-coins"></i> 5. Budget &amp; Funding</div>
              <table class="line-items-table" style="margin-bottom:12px;">
                <thead>
                  <tr><th>Expense Category</th><th>Item Description &amp; Vendor Purpose</th><th style="text-align:right;">Estimated Cost</th></tr>
                </thead>
                <tbody>
                  @for (i of proposal.items; track i.id) {
                    <tr>
                      <td><span class="badge badge-roll">{{ fmtCategory(i.category) }}</span></td>
                      <td>{{ i.description }}</td>
                      <td style="text-align:right; font-weight:600;">₹{{ i.amount | number:'1.0-0' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
              <div class="dossier-pill-grid">
                <div class="dossier-pill"><strong>Gross Line Items</strong>₹{{ proposal.requestedAmount | number:'1.0-0' }}</div>
                <div class="dossier-pill"><strong>Contingency Buffer</strong>₹{{ (proposal.contingencyBuffer || 0) | number:'1.0-0' }}</div>
                <div class="dossier-pill"><strong>Expected Sponsorship Offset</strong>₹{{ (proposal.expectedSponsorship || 0) | number:'1.0-0' }}</div>
                <div class="dossier-pill">
                  <strong>Approved Grant (Escrow)</strong>
                  <span style="color:var(--brand-forest-green); font-weight:700;">
                    {{ proposal.approvedAmount ? ('₹' + (proposal.approvedAmount | number:'1.0-0')) : 'Pending' }}
                  </span>
                </div>
                <div class="dossier-pill"><strong>Disbursed Funds</strong>₹{{ (proposal.disbursedAmount || 0) | number:'1.0-0' }}</div>
              </div>
            </div>

            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-shield-halved"></i> 6. Operational Risks &amp; Mitigation Plans</div>
              <p style="font-size:0.9rem; line-height:1.5; margin:0;">
                {{ proposal.risksAndMitigation || 'Operational risks monitored under campus security standards. Standby facilities and medical room notified.' }}
              </p>
            </div>

            <div class="dossier-block">
              <div class="dossier-block-title"><i class="fa-solid fa-stamp"></i> 7. Sign-Off &amp; Official Audit Trail</div>
              <div style="display:grid; gap:10px;">
                <div style="background:var(--bg-subtle); padding:10px 14px; border-radius:6px; border-left:4px solid var(--brand-forest-green);">
                  <strong style="font-size:0.83rem; color:var(--brand-forest-green); display:block;"><i class="fa-solid fa-user-tie"></i> Faculty Club Mentor Sign-Off</strong>
                  <span style="font-size:0.88rem; color:var(--text-primary);">{{ proposal.facultyMentorSignOff || 'Pending club faculty endorsement.' }}</span>
                </div>
                <div style="background:var(--bg-subtle); padding:10px 14px; border-radius:6px; border-left:4px solid var(--brand-dean-navy);">
                  <strong style="font-size:0.83rem; color:var(--brand-dean-navy); display:block;"><i class="fa-solid fa-building-columns"></i> Dean of Student Affairs Review</strong>
                  <span style="font-size:0.88rem; color:var(--text-primary);">{{ proposal.deanSignOff || (proposal.rejectionReason ? 'Rejected: ' + proposal.rejectionReason : 'Awaiting administrative review.') }}</span>
                  @if (proposal.deanSignature) {
                    <div style="margin-top:10px; padding:10px; background:#FFFFFF; border:1px solid var(--border-subtle); border-radius:6px; display:inline-block;">
                      <img [src]="proposal.deanSignature" alt="Dean Approval Signature" style="max-height:70px; display:block;">
                      <span style="font-size:0.74rem; color:#475569; display:block; margin-top:4px; border-top:1px solid #E2E8F0; padding-top:3px;">
                        Digitally Signed by {{ proposal.approvedByName || 'Dean' }} ({{ proposal.approvedByStaffId || 'dean' }})
                      </span>
                    </div>
                  }
                </div>
                <div style="background:var(--bg-subtle); padding:10px 14px; border-radius:6px; border-left:4px solid var(--brand-finance-amber);">
                  <strong style="font-size:0.83rem; color:var(--brand-finance-amber); display:block;"><i class="fa-solid fa-receipt"></i> University Treasury &amp; Cashier Log</strong>
                  <span style="font-size:0.88rem; color:var(--text-primary);">{{ proposal.financeSignOff || (proposal.status === 'APPROVED' ? 'Grant ready for cashier pickup. Dynamic OTP generated.' : 'No disbursement issued yet.') }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-outline" style="font-size:0.85rem;" (click)="printDossier()">
              <i class="fa-solid fa-print"></i> Print Official Dossier
            </button>
            <button type="button" class="btn btn-secondary" style="font-size:0.85rem;" (click)="closed.emit()">Close Dossier</button>
          </div>
        </div>
      </div>
    }
  `
})
export class DossierModalComponent {
  @Input() proposal: ProposalView | null = null;
  @Output() closed = new EventEmitter<void>();

  fmtCategory = formatCategory;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.proposal) this.closed.emit();
  }

  onBackdropClick(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  printDossier(): void {
    window.print();
  }
}
