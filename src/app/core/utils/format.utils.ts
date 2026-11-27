export function formatCategory(cat: string): string {
  const map: Record<string, string> = {
    VENUE_LOGISTICS: 'Venue & AV',
    SPEAKER_HONORARIUM: 'Honorarium',
    REFRESHMENTS: 'Catering',
    AWARDS_PRIZES: 'Prizes',
    MARKETING: 'Marketing'
  };
  return map[cat] || cat;
}

export function formatStatus(status: string): string {
  const map: Record<string, string> = {
    SUBMITTED: 'Under Review',
    APPROVED: 'Approved (Escrow Locked)',
    DISBURSED: 'Funds Disbursed',
    RECONCILED: 'Reconciled & Closed',
    REJECTED: 'Rejected'
  };
  return map[status] || status;
}

export function statusIconClass(status: string): string {
  const map: Record<string, string> = {
    SUBMITTED: 'fa-solid fa-clock',
    APPROVED: 'fa-solid fa-lock',
    DISBURSED: 'fa-solid fa-money-bill-wave',
    RECONCILED: 'fa-solid fa-check-double',
    REJECTED: 'fa-solid fa-ban'
  };
  return map[status] || 'fa-solid fa-circle-info';
}

export function countWords(text: string): number {
  const trimmed = (text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
