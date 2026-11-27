export interface OfficerView {
  clubCode: string;
  clubName: string;
  role: string;
}

export interface SessionState {
  csrf: string;
  username: string;
  role: 'ANONYMOUS' | 'STUDENT' | 'DEAN' | 'FINANCE';
  fullName?: string;
  department?: string;
  rollNumber?: string;
  cohort?: string;
  batchYear?: string;
  offices?: OfficerView[];
}

export interface ClubView {
  id: number;
  code: string;
  name: string;
  category: string;
  facultyMentorName: string;
  facultyMentorEmail: string;
}

export interface BudgetItemDto {
  category: string;
  description: string;
  amount: number;
}

export interface BudgetItemView {
  id: number;
  category: string;
  description: string;
  amount: number;
}

export interface ProposalView {
  id: number;
  clubId: number;
  clubCode: string;
  clubName: string;
  clubCategory: string;
  submittedByUsername: string;
  submittedByRoll: string | null;
  title: string;
  decisionRequested: string | null;
  approvalDeadline: string | null;
  submittedDate: string | null;
  purpose: string | null;
  description: string | null;
  targetAudience: string | null;
  expectedAttendees: number;
  successGoals: string | null;
  eventFormat: string | null;
  eventTheme: string | null;
  eventDate: string;
  eventTime: string | null;
  venue: string;
  highLevelSchedule: string | null;
  keyDeliverables: string | null;
  teamResponsibilities: string | null;
  planningMilestones: string | null;
  requestedAmount: number;
  contingencyBuffer: number | null;
  expectedSponsorship: number | null;
  approvedAmount: number | null;
  disbursedAmount: number | null;
  risksAndMitigation: string | null;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'DISBURSED' | 'RECONCILED';
  handoverOtp: string | null;
  facultyMentorSignOff: string | null;
  deanSignOff: string | null;
  financeSignOff: string | null;
  approvedByStaffId: string | null;
  approvedByName: string | null;
  deanSignature: string | null;
  rejectionReason: string | null;
  disbursedAt: string | null;
  items: BudgetItemView[];
}

export interface BudgetMetricsView {
  totalBudget: number;
  committedBudget: number;
  disbursedBudget: number;
  availableBudget: number;
  totalProposals: number;
  approvedProposals: number;
  disbursedProposals: number;
}

export interface StudentAccountView {
  id: number;
  username: string;
  rollNumber: string;
  department: string | null;
  cohort: string | null;
  batchYear: string | null;
  accountStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedByStaffId: string | null;
  approvedByName: string | null;
  registeredAt: string | null;
}

export interface ProposalSubmission {
  clubId: number;
  title: string;
  decisionRequested: string;
  approvalDeadline: string | null;
  purpose: string;
  description: string;
  targetAudience: string;
  expectedAttendees: number;
  successGoals: string;
  eventFormat: string;
  eventTheme: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  highLevelSchedule: string;
  keyDeliverables: string;
  teamResponsibilities: string;
  planningMilestones: string;
  contingencyBuffer: number;
  expectedSponsorship: number;
  items: BudgetItemDto[];
  risksAndMitigation: string;
}

export interface DeanApprovalPayload {
  approvedAmount: number;
  priority: string;
  note?: string;
  signature?: string | null;
}
