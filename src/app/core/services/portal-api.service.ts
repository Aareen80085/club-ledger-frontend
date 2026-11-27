import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  BudgetMetricsView,
  ClubView,
  DeanApprovalPayload,
  ProposalSubmission,
  ProposalView,
  StudentAccountView
} from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class PortalApiService {
  private readonly http = inject(HttpClient);
  readonly statusMessage = signal<string>('');
  readonly statusSuccess = signal<boolean>(false);

  clearStatus(): void {
    this.statusMessage.set('');
    this.statusSuccess.set(false);
  }

  setStatus(message: string, success = false): void {
    this.statusMessage.set(message);
    this.statusSuccess.set(success);
  }

  extractError(err: unknown): string {
    const e = err as { status?: number; error?: { message?: string } | string; message?: string };
    const msg = typeof e?.error === 'object' ? e?.error?.message || '' : '';
    const map: Record<number, string> = {
      400: msg || 'Please verify your input fields and itemized line items.',
      401: msg || 'Invalid credentials or unauthorized Handover OTP.',
      403: msg || 'Restricted access: Only authorized Club Presidents or Treasurers can perform this action.',
      404: 'Requested proposal or club record was not found.',
      409: msg || 'Conflict: Venue collision, treasury budget overdraw, or club delinquency lock.'
    };
    return msg || (e?.status ? map[e.status] : '') || e?.message || 'Request failed.';
  }

  getClubs(): Promise<ClubView[]> {
    return firstValueFrom(this.http.get<ClubView[]>('/api/clubs'));
  }

  getProposals(): Promise<ProposalView[]> {
    return firstValueFrom(this.http.get<ProposalView[]>('/api/proposals'));
  }

  submitProposal(payload: ProposalSubmission): Promise<ProposalView> {
    return firstValueFrom(this.http.post<ProposalView>('/api/proposals', payload));
  }

  reconcileProposal(id: number, actualAttendees: number, invoiceSummary: string): Promise<ProposalView> {
    return firstValueFrom(this.http.post<ProposalView>(`/api/proposals/${id}/reconcile`, { actualAttendees, invoiceSummary }));
  }

  getDeanMetrics(): Promise<BudgetMetricsView> {
    return firstValueFrom(this.http.get<BudgetMetricsView>('/api/dean/metrics'));
  }

  getDeanProposals(): Promise<ProposalView[]> {
    return firstValueFrom(this.http.get<ProposalView[]>('/api/dean/proposals'));
  }

  approveDeanProposal(id: number, payload: DeanApprovalPayload): Promise<ProposalView> {
    return firstValueFrom(this.http.post<ProposalView>(`/api/dean/proposals/${id}/approve`, payload));
  }

  rejectDeanProposal(id: number, reason: string): Promise<ProposalView> {
    return firstValueFrom(this.http.post<ProposalView>(`/api/dean/proposals/${id}/reject`, { reason }));
  }

  updateDeanPriority(id: number, priority: string): Promise<void> {
    return firstValueFrom(this.http.post<void>(`/api/dean/proposals/${id}/priority`, { priority }));
  }

  getDeanUsers(): Promise<StudentAccountView[]> {
    return firstValueFrom(this.http.get<StudentAccountView[]>('/api/dean/users'));
  }

  approveDeanUser(id: number): Promise<StudentAccountView> {
    return firstValueFrom(this.http.post<StudentAccountView>(`/api/dean/users/${id}/approve`, {}));
  }

  rejectDeanUser(id: number): Promise<StudentAccountView> {
    return firstValueFrom(this.http.post<StudentAccountView>(`/api/dean/users/${id}/reject`, {}));
  }

  getFinanceDisbursements(): Promise<ProposalView[]> {
    return firstValueFrom(this.http.get<ProposalView[]>('/api/finance/disbursements'));
  }

  releaseFinanceFunds(id: number, handoverOtp: string, verifiedRoll: string): Promise<ProposalView> {
    return firstValueFrom(
      this.http.post<ProposalView>(`/api/finance/disbursements/${id}/release`, { handoverOtp, verifiedRoll })
    );
  }
}
