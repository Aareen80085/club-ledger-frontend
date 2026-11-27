import { DecimalPipe } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  ViewChild,
  inject,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProposalView } from '../../core/models/portal.models';
import { AuthService } from '../../core/services/auth.service';
import { PortalApiService } from '../../core/services/portal-api.service';

@Component({
  selector: 'app-grant-adjudication-modal',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    @if (proposal) {
      <div id="grantAdjudicationModal" class="modal-backdrop open" (click)="onBackdrop($event)">
        <div class="modal-box" style="max-width:640px;">
          <div class="modal-header">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="background:var(--brand-dean-navy); color:#FFF; width:40px; height:40px; border-radius:8px; display:grid; place-items:center; font-size:18px;">
                <i class="fa-solid fa-sliders"></i>
              </span>
              <div>
                <h3 style="font-size:1.15rem; font-weight:700; margin:0;">Adjudicate Proposal #{{ proposal.id }}: {{ proposal.title }}</h3>
                <span style="font-size:0.83rem; color:var(--text-muted);">{{ proposal.clubName }} ({{ proposal.clubCategory }}) | {{ proposal.venue }} on {{ proposal.eventDate }}</span>
              </div>
            </div>
            <button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.85rem;" (click)="closed.emit()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div class="modal-body" style="display:grid; gap:18px;">
            <div class="live-summary-card" style="margin-top:0;">
              <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; font-size:0.86rem;">
                <div>
                  <span style="color:var(--text-muted); font-size:0.75rem; display:block;">REQUESTED ASK</span>
                  <strong style="font-size:1.1rem;">₹{{ proposal.requestedAmount | number:'1.0-0' }}</strong>
                </div>
                <div>
                  <span style="color:var(--text-muted); font-size:0.75rem; display:block;">AVAILABLE POOL</span>
                  <strong style="font-size:1.1rem; color:var(--brand-forest-green);">₹{{ availableBase() | number:'1.0-0' }}</strong>
                </div>
                <div>
                  <span style="color:var(--text-muted); font-size:0.75rem; display:block;">ADJUSTMENT DELTA</span>
                  <strong style="font-size:1.1rem;" [style.color]="deltaColor()">{{ deltaLabel() }}</strong>
                </div>
              </div>
            </div>

            <div>
              <label style="font-size:0.84rem; font-weight:600; display:block; margin-bottom:8px;">Quick Allocation Presets</label>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                @for (pct of [100, 85, 75, 50]; track pct) {
                  <button type="button" class="template-chip" (click)="applyPct(pct)">
                    {{ pct === 100 ? '100% (Full Ask)' : pct + '%' }}
                  </button>
                }
              </div>
            </div>

            <div class="form-row-2" style="align-items:end;">
              <div class="input-field">
                <label>Adjust Approved Amount (₹)</label>
                <input name="adjAmt" [(ngModel)]="approvedAmount" type="number" min="1" step="100" required>
              </div>
              <div class="input-field">
                <label>Priority Triage</label>
                <select name="adjPri" [(ngModel)]="priority">
                  <option value="HIGH">HIGH Priority</option>
                  <option value="MEDIUM">MEDIUM Priority</option>
                  <option value="LOW">LOW Priority</option>
                </select>
              </div>
            </div>

            <div>
              <input
                name="adjSlider"
                type="range"
                [min]="100"
                [max]="maxSlider()"
                [step]="500"
                [(ngModel)]="approvedAmount"
                style="padding:0; border:none; background:transparent; cursor:pointer;"
              >
              <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--text-muted); margin-top:4px;">
                <span>Min: ₹100</span>
                <span [style.color]="remainingPool() < 0 ? '#EF4444' : 'var(--text-muted)'">
                  Remaining pool after lock: ₹{{ remainingPool() | number:'1.0-0' }}
                </span>
                <span>Max: ₹{{ maxSlider() | number:'1.0-0' }}</span>
              </div>
            </div>

            <div class="input-field">
              <label>Dean Sanction / Adjustment Justification</label>
              <textarea name="adjNote" [(ngModel)]="note" rows="2" maxlength="400" placeholder="Optional note explaining partial allocation, line-item caps, or conditions..."></textarea>
            </div>

            <div class="input-field">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <label><i class="fa-solid fa-signature" style="color:var(--brand-forest-green);"></i> Official Dean / Admin Approval Signature</label>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-outline" style="padding:3px 10px; font-size:0.76rem;" (click)="autoSign()">
                    <i class="fa-solid fa-pen-fancy"></i> Auto-Sign Name
                  </button>
                  <button type="button" class="btn btn-outline" style="padding:3px 10px; font-size:0.76rem;" (click)="clearSignature()">
                    <i class="fa-solid fa-eraser"></i> Clear
                  </button>
                </div>
              </div>
              <div style="border:1.5px dashed var(--border-accent); border-radius:8px; background:#FFFFFF; padding:6px; display:flex; flex-direction:column; align-items:center;">
                <canvas
                  #sigCanvas
                  width="540"
                  height="110"
                  style="width:100%; height:110px; cursor:crosshair; touch-action:none;"
                  (mousedown)="startDraw($event)"
                  (mousemove)="moveDraw($event)"
                  (mouseup)="endDraw()"
                  (mouseleave)="endDraw()"
                  (touchstart)="startDraw($event)"
                  (touchmove)="moveDraw($event)"
                  (touchend)="endDraw()"
                ></canvas>
                <span style="font-size:0.74rem; color:#64748B; margin-top:2px;">{{ sigHint() }}</span>
              </div>
            </div>

            @if (rejectMode()) {
              <div style="padding:12px; border-radius:8px; border:1px solid rgba(248,113,113,0.4); background:rgba(248,113,113,0.08);">
                <label style="font-size:0.84rem; font-weight:600; color:#DC2626; display:block; margin-bottom:6px;">Rejection Rationale</label>
                <input name="rejReason" [(ngModel)]="rejectReason" placeholder="Enter reason for rejecting this grant proposal...">
              </div>
            }
          </div>

          <div class="modal-footer" style="justify-content:space-between;">
            <button type="button" class="btn btn-danger" style="font-size:0.85rem;" (click)="onRejectClick()">
              <i [class]="rejectMode() ? 'fa-solid fa-check' : 'fa-solid fa-ban'"></i>
              {{ rejectMode() ? 'Confirm Rejection' : 'Reject Proposal' }}
            </button>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-outline" style="font-size:0.85rem;" (click)="closed.emit()">Cancel</button>
              <button type="button" class="btn btn-primary" style="font-size:0.88rem;" (click)="onApprove()">
                <i class="fa-solid fa-lock"></i> Approve &amp; Lock Escrow
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class GrantAdjudicationModalComponent implements OnChanges {
  private readonly api = inject(PortalApiService);
  private readonly auth = inject(AuthService);

  @Input() proposal: ProposalView | null = null;
  @Input() availableBudget = 0;
  @Output() closed = new EventEmitter<void>();
  @Output() updated = new EventEmitter<void>();

  @ViewChild('sigCanvas') sigCanvasRef?: ElementRef<HTMLCanvasElement>;

  approvedAmount = 0;
  priority = 'MEDIUM';
  note = '';
  rejectReason = 'Budget cap exceeded or non-standard line items.';
  readonly rejectMode = signal(false);
  readonly sigHint = signal('Draw your signature above or click "Auto-Sign Name"');
  private hasSignature = false;
  private isDrawing = false;

  ngOnChanges(): void {
    if (!this.proposal) return;
    const req = Number(this.proposal.requestedAmount) || 0;
    this.approvedAmount = this.proposal.approvedAmount ? Number(this.proposal.approvedAmount) : req;
    this.priority = this.proposal.priority || 'MEDIUM';
    this.note = '';
    this.rejectMode.set(false);
    this.hasSignature = false;
    this.sigHint.set('Draw your signature above or click "Auto-Sign Name"');

    setTimeout(() => {
      this.clearSignature();
      if (this.proposal?.deanSignature && this.sigCanvasRef) {
        const canvas = this.sigCanvasRef.nativeElement;
        const img = new Image();
        img.onload = () => {
          canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
          this.hasSignature = true;
          this.sigHint.set('Existing approval signature loaded (draw or clear to replace)');
        };
        img.src = this.proposal.deanSignature;
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.proposal) this.closed.emit();
  }

  onBackdrop(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  availableBase(): number {
    const prev = this.proposal?.status === 'APPROVED' && this.proposal.approvedAmount
      ? Number(this.proposal.approvedAmount)
      : 0;
    return (Number(this.availableBudget) || 0) + prev;
  }

  maxSlider(): number {
    const req = Number(this.proposal?.requestedAmount) || 0;
    return Math.ceil(Math.max(req * 1.25, this.approvedAmount, 10000));
  }

  remainingPool(): number {
    return this.availableBase() - (Number(this.approvedAmount) || 0);
  }

  deltaLabel(): string {
    const req = Number(this.proposal?.requestedAmount) || 0;
    const delta = (Number(this.approvedAmount) || 0) - req;
    const pct = req > 0 ? Math.round((delta / req) * 100) : 0;
    if (delta === 0) return 'Full Request (0%)';
    if (delta < 0) return `-₹${Math.abs(delta).toLocaleString('en-IN')} (${pct}%)`;
    return `+₹${delta.toLocaleString('en-IN')} (+${pct}%)`;
  }

  deltaColor(): string {
    const req = Number(this.proposal?.requestedAmount) || 0;
    const delta = (Number(this.approvedAmount) || 0) - req;
    if (delta === 0) return 'var(--brand-forest-green)';
    return delta < 0 ? 'var(--brand-finance-amber)' : 'var(--brand-dean-navy)';
  }

  applyPct(pct: number): void {
    const req = Number(this.proposal?.requestedAmount) || 0;
    this.approvedAmount = Math.max(100, Math.round((req * pct) / 100));
  }

  private getCanvasPos(e: MouseEvent | TouchEvent): { x: number; y: number } {
    const canvas = this.sigCanvasRef!.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  startDraw(e: MouseEvent | TouchEvent): void {
    const canvas = this.sigCanvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    this.isDrawing = true;
    this.hasSignature = true;
    const pos = this.getCanvasPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    this.sigHint.set('Signature captured');
  }

  moveDraw(e: MouseEvent | TouchEvent): void {
    if (!this.isDrawing || !this.sigCanvasRef) return;
    if ('touches' in e) e.preventDefault();
    const ctx = this.sigCanvasRef.nativeElement.getContext('2d');
    if (!ctx) return;
    const pos = this.getCanvasPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  endDraw(): void {
    this.isDrawing = false;
  }

  clearSignature(): void {
    const canvas = this.sigCanvasRef?.nativeElement;
    if (!canvas) return;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    this.hasSignature = false;
    this.sigHint.set('Draw your signature above or click "Auto-Sign Name"');
  }

  autoSign(): void {
    const canvas = this.sigCanvasRef?.nativeElement;
    if (!canvas) return;
    this.clearSignature();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const s = this.auth.session();
    const signer = s.fullName || s.username || 'Dean of Student Affairs';
    ctx.save();
    ctx.fillStyle = '#0F172A';
    ctx.font = "italic 34px Georgia, 'Brush Script MT', cursive";
    ctx.textBaseline = 'middle';
    ctx.fillText(signer, 24, canvas.height / 2 - 4);
    ctx.strokeStyle = '#00684A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, canvas.height / 2 + 22);
    ctx.lineTo(Math.min(canvas.width - 24, 24 + ctx.measureText(signer).width + 18), canvas.height / 2 + 18);
    ctx.stroke();
    ctx.restore();
    this.hasSignature = true;
    this.sigHint.set(`Auto-signed as ${signer}`);
  }

  async onApprove(): Promise<void> {
    if (!this.proposal) return;
    const amt = Number(this.approvedAmount);
    if (isNaN(amt) || amt <= 0) {
      this.api.setStatus('Please enter a valid positive grant amount.');
      return;
    }
    try {
      const signature = this.hasSignature && this.sigCanvasRef
        ? this.sigCanvasRef.nativeElement.toDataURL('image/png')
        : null;
      await this.api.approveDeanProposal(this.proposal.id, {
        approvedAmount: amt,
        priority: this.priority,
        note: this.note,
        signature
      });
      this.api.setStatus(
        `Grant #${this.proposal.id} approved for ₹${amt.toLocaleString('en-IN')} (${this.priority} Priority) and locked into escrow.`,
        true
      );
      this.updated.emit();
      this.closed.emit();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }

  async onRejectClick(): Promise<void> {
    if (!this.proposal) return;
    if (!this.rejectMode()) {
      this.rejectMode.set(true);
      return;
    }
    try {
      await this.api.rejectDeanProposal(
        this.proposal.id,
        this.rejectReason.trim() || 'Rejected by Dean of Student Affairs.'
      );
      this.api.setStatus(`Proposal #${this.proposal.id} was rejected.`);
      this.updated.emit();
      this.closed.emit();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
