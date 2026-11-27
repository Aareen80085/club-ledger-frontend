import { Component, EventEmitter, Input, Output, computed, inject } from '@angular/core';
import { StudentAccountView } from '../../core/models/portal.models';
import { PortalApiService } from '../../core/services/portal-api.service';

@Component({
  selector: 'app-user-approvals-table',
  standalone: true,
  template: `
    <div class="card" style="margin-bottom:24px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
        <div class="card-title">
          <i class="fa-solid fa-user-shield" style="color:var(--brand-dean-navy);"></i>
          New User Registration Approvals
          <span
            class="badge"
            [class.badge-disbursed]="pendingCount() > 0"
            [class.badge-approved]="pendingCount() === 0"
            style="margin-left:6px;"
          >
            {{ pendingCount() }} Pending
          </span>
        </div>
        <span style="font-size:0.82rem; color:var(--text-muted);">Newly registered students cannot sign in until approved by an Admin/Dean.</span>
      </div>
      <div class="data-table-container" style="box-shadow:none; border:none;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Roll Number</th>
              <th>Department / Cohort</th>
              <th>Registered</th>
              <th>Status</th>
              <th>Approved By</th>
              <th style="text-align:right;">Admin Action</th>
            </tr>
          </thead>
          <tbody>
            @if (!users.length) {
              <tr><td colspan="7" style="text-align:center; padding:20px; color:var(--text-muted);">No registered student accounts found.</td></tr>
            }
            @for (u of users; track u.id) {
              <tr>
                <td><strong>{{ u.username }}</strong></td>
                <td><span class="badge badge-roll">{{ u.rollNumber }}</span></td>
                <td style="font-size:0.84rem; color:var(--text-secondary);">{{ u.department || 'Engineering' }}</td>
                <td style="font-size:0.84rem; color:var(--text-muted);">{{ u.registeredAt || 'Seeded' }}</td>
                <td>
                  <span
                    class="badge"
                    [class.badge-approved]="u.accountStatus === 'APPROVED'"
                    [class.badge-rejected]="u.accountStatus === 'REJECTED'"
                    [class.badge-disbursed]="u.accountStatus === 'PENDING'"
                  >
                    {{ u.accountStatus }}
                  </span>
                </td>
                <td style="font-size:0.84rem; color:var(--text-secondary);">
                  {{ u.approvedByName ? (u.approvedByName + ' (' + (u.approvedByStaffId || 'dean') + ')') : (u.accountStatus === 'APPROVED' ? 'University Roster' : 'Pending') }}
                </td>
                <td style="text-align:right;">
                  <div style="display:inline-flex; gap:6px;">
                    @if (u.accountStatus !== 'APPROVED') {
                      <button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.8rem;" (click)="approve(u)">Approve</button>
                    }
                    @if (u.accountStatus !== 'REJECTED') {
                      <button type="button" class="btn btn-danger" style="padding:4px 10px; font-size:0.8rem;" (click)="reject(u)">Reject</button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class UserApprovalsTableComponent {
  private readonly api = inject(PortalApiService);

  @Input() users: StudentAccountView[] = [];
  @Output() updated = new EventEmitter<void>();

  pendingCount = computed(() => this.users.filter(u => u.accountStatus === 'PENDING').length);

  async approve(u: StudentAccountView): Promise<void> {
    try {
      await this.api.approveDeanUser(u.id);
      this.api.setStatus(`User "${u.username}" approved for portal access.`, true);
      this.updated.emit();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }

  async reject(u: StudentAccountView): Promise<void> {
    try {
      await this.api.rejectDeanUser(u.id);
      this.api.setStatus(`User "${u.username}" rejected.`);
      this.updated.emit();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
