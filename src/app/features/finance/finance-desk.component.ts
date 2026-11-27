import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProposalView } from '../../core/models/portal.models';
import { PortalApiService } from '../../core/services/portal-api.service';
import { formatStatus, statusIconClass } from '../../core/utils/format.utils';

@Component({
  selector: 'app-finance-desk',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    <div id="financeBoard">
      <div style="margin-bottom:18px;">
        <h1 style="font-size:1.9rem;"><i class="fa-solid fa-receipt" style="color:var(--brand-finance-amber); margin-right:8px;"></i> University Treasury &amp; Bursar Desk</h1>
        <p class="lead-subtitle" style="margin-bottom:16px;">Physical grant disbursement counter. Verify student treasurer roll number and dynamic 6-digit Handover OTP.</p>
      </div>

      <div class="data-table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Event Title &amp; Club</th>
              <th>Venue &amp; Date</th>
              <th>Club Treasurer</th>
              <th>Approved Amount</th>
              <th>Status</th>
              <th style="text-align:right;">Cashier Verification &amp; Handover</th>
            </tr>
          </thead>
          <tbody>
            @if (!queue().length) {
              <tr>
                <td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">
                  <i class="fa-solid fa-inbox" style="font-size:26px; display:block; margin-bottom:8px;"></i>
                  No active grants waiting for treasury release.
                </td>
              </tr>
            }
            @for (prop of queue(); track prop.id) {
              <tr>
                <td style="font-weight:600; font-family:var(--font-mono);">#{{ prop.id }}</td>
                <td>
                  <strong>{{ prop.title }}</strong><br>
                  <span style="font-size:0.82rem; color:var(--text-secondary);">{{ prop.clubName }}</span>
                </td>
                <td>
                  {{ prop.venue }}<br>
                  <span style="font-size:0.82rem; color:var(--text-muted);">{{ prop.eventDate }}</span>
                </td>
                <td>
                  {{ prop.submittedByUsername }}<br>
                  <span class="badge badge-roll">{{ prop.submittedByRoll || 'N/A' }}</span>
                </td>
                <td style="font-weight:700; color:var(--brand-forest-green);">
                  ₹{{ (prop.approvedAmount || prop.requestedAmount) | number:'1.0-0' }}
                </td>
                <td>
                  <span class="badge badge-{{ prop.status.toLowerCase() }}">
                    <i [class]="iconFor(prop.status)"></i> {{ fmtStatus(prop.status) }}
                  </span>
                </td>
                <td style="text-align:right;">
                  @if (prop.status === 'APPROVED') {
                    <div style="display:inline-flex; gap:8px; align-items:center;">
                      <input
                        [name]="'roll_' + prop.id"
                        [(ngModel)]="rollInputs[prop.id]"
                        placeholder="Treasurer Roll #"
                        style="width:130px; padding:6px 10px; font-size:0.85rem;"
                      >
                      <input
                        [name]="'otp_' + prop.id"
                        [(ngModel)]="otpInputs[prop.id]"
                        placeholder="6-Digit OTP"
                        maxlength="6"
                        style="width:110px; padding:6px 10px; font-size:0.85rem; font-family:var(--font-mono);"
                      >
                      <button type="button" class="btn btn-finance" style="padding:6px 12px; font-size:0.85rem;" (click)="release(prop)">
                        <i class="fa-solid fa-money-bill-transfer"></i> Disburse
                      </button>
                    </div>
                  } @else {
                    <span style="font-size:0.82rem; color:var(--text-muted);">{{ prop.financeSignOff || 'Disbursed' }}</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class FinanceDeskComponent implements OnInit {
  private readonly api = inject(PortalApiService);

  readonly queue = signal<ProposalView[]>([]);
  rollInputs: Record<number, string> = {};
  otpInputs: Record<number, string> = {};

  fmtStatus = formatStatus;
  iconFor = statusIconClass;

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    const items = await this.api.getFinanceDisbursements();
    this.queue.set(items);
  }

  async release(prop: ProposalView): Promise<void> {
    const otp = (this.otpInputs[prop.id] || '').trim();
    const roll = (this.rollInputs[prop.id] || '').trim();
    if (!otp || !roll) {
      this.api.setStatus('Both Treasurer Roll Number and 6-digit Handover OTP are required.');
      return;
    }
    try {
      await this.api.releaseFinanceFunds(prop.id, otp, roll);
      this.api.setStatus(`Funds disbursed for Grant #${prop.id}. Reconciliation timer started.`, true);
      await this.loadData();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
