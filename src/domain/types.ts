export type OpportunityType = 'RFP' | 'Grant' | 'Tender' | 'Commercial Bid' | 'Unknown';

export type ComplianceStatus =
  | 'Compliant'
  | 'Partial'
  | 'Missing'
  | 'Not Applicable'
  | 'Needs Review';

export type VerificationStatus = 'Verified' | 'Needs Review' | 'Unverified' | 'Flagged';

export type RequirementCategory =
  | 'Eligibility'
  | 'Mandatory'
  | 'Technical'
  | 'Deliverable'
  | 'Certification'
  | 'Evaluation'
  | 'Submission'
  | 'Financial'
  | 'Security'
  | 'Legal';

export type EvidenceCategory =
  | 'Organization Profile'
  | 'Previous Project'
  | 'Case Study'
  | 'Certification'
  | 'Team Qualification'
  | 'Policy'
  | 'Technical Capability'
  | 'Financial Document'
  | 'Reference';

export type ProposalSectionStatus = 'Not Started' | 'Draft' | 'In Review' | 'Approved';

export type TaskStage = 'To Do' | 'In Progress' | 'Review' | 'Done';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type SubmissionStatus =
  | 'Draft'
  | 'In Review'
  | 'Blocked'
  | 'Ready for Submission'
  | 'Manually Submitted';

export type TeamRole =
  | 'Proposal Owner'
  | 'Technical Lead'
  | 'Finance Reviewer'
  | 'Compliance Reviewer'
  | 'Final Approver';

export interface EvaluationCriterion {
  id: string;
  criterion: string;
  weight: number | null;
  notes: string;
}

export interface SourceDocument {
  id: string;
  name: string;
  format: 'sample' | 'txt' | 'pdf' | 'pasted';
  sizeBytes: number;
  uploadedAt: string;
  content: string;
  extractionMode: 'gemini' | 'deterministic' | 'seeded' | 'pending';
  injectionWarnings: string[];
}

export interface Requirement {
  id: string;
  title: string;
  description: string;
  category: RequirementCategory;
  mandatory: boolean;
  sourceReference: string;
  sourcePassage: string;
  confidence: number;
  verificationStatus: VerificationStatus;
  owner: TeamRole;
  complianceStatus: ComplianceStatus;
  evidenceIds: string[];
  proposalSectionId: string | null;
  risk: 'Low' | 'Medium' | 'High' | 'Critical';
  reviewerNotes: string;
  naJustification?: string;
  naReviewed?: boolean;
  ambiguityFlag: boolean;
  ambiguityNote?: string;
  evaluationWeight?: number;
}

export interface EvidenceRecord {
  id: string;
  title: string;
  category: EvidenceCategory;
  description: string;
  source: string;
  verificationStatus: 'Verified' | 'Unverified' | 'Pending';
  tags: string[];
  expirationDate?: string;
  updatedAt: string;
  synthetic: boolean;
}

export interface ProposalRevision {
  id: string;
  timestamp: string;
  author: TeamRole;
  mode: 'gemini' | 'deterministic' | 'manual';
  summary: string;
  content: string;
}

export interface ProposalSection {
  id: string;
  order: number;
  title: string;
  status: ProposalSectionStatus;
  owner: TeamRole;
  content: string;
  linkedRequirementIds: string[];
  linkedEvidenceIds: string[];
  revisions: ProposalRevision[];
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  author: TeamRole;
  text: string;
  timestamp: string;
}

export interface WorkflowTask {
  id: string;
  title: string;
  description: string;
  stage: TaskStage;
  priority: TaskPriority;
  owner: TeamRole;
  dueDate: string;
  linkedRequirementId?: string;
  linkedSectionId?: string;
  comments: TaskComment[];
}

export interface ApprovalRecord {
  id: string;
  role: TeamRole;
  label: string;
  status: 'Pending' | 'Approved' | 'Changes Requested';
  updatedAt?: string;
  notes: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  category: 'Attachment' | 'Compliance' | 'Formatting' | 'Sign-off' | 'Submission';
  required: boolean;
  completed: boolean;
  notes: string;
}

export interface BidNoBidFactor {
  key:
    | 'eligibility'
    | 'technical'
    | 'evidence'
    | 'deadline'
    | 'capacity'
    | 'strategic'
    | 'budget';
  label: string;
  score: number | null; // 0-100 or null for Unknown
  weight: number; // relative weight
  notes: string;
}

export interface BidNoBidState {
  mandatoryEligibilityFailed: boolean;
  eligibilityFailureReason: string;
  factors: BidNoBidFactor[];
}

export interface StageTrace {
  id: string;
  stage:
    | 'Intake & Validation'
    | 'Requirement Extraction'
    | 'Evidence Matching'
    | 'Draft Generation'
    | 'Compliance Review'
    | 'Readiness Evaluation'
    | 'Human Approval';
  status: 'Completed' | 'Warning' | 'Failed' | 'Pending' | 'Running';
  engine: 'Gemini' | 'Deterministic' | 'Rule Engine' | 'Human';
  timestamp: string;
  summary: string;
  references: string[];
  error?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  opportunityId?: string;
  detail: string;
  kind: 'info' | 'warning' | 'success' | 'error';
}

export interface Opportunity {
  id: string;
  code: string;
  title: string;
  issuer: string;
  referenceId: string;
  type: OpportunityType;
  country: string;
  language: string;
  currency: string;
  budget: number | null; // null = Unknown (distinguished from 0)
  deadline: string; // ISO date string or ''
  timezone: string;
  stage: 'Qualification' | 'Analysis' | 'Drafting' | 'Review' | 'Submitted';
  submissionStatus: SubmissionStatus;
  manualSubmittedAt?: string;
  submissionInstructions: string;
  exclusions: string[];
  imagePath: string;
  summary: string;
  synthetic: boolean;
  evaluationCriteria: EvaluationCriterion[];
  documents: SourceDocument[];
  requirements: Requirement[];
  proposalSections: ProposalSection[];
  tasks: WorkflowTask[];
  approvals: ApprovalRecord[];
  checklist: ChecklistItem[];
  bidNoBid: BidNoBidState;
  traces: StageTrace[];
}

export interface OrganizationProfile {
  name: string;
  legalEntity: string;
  headquarters: string;
  summary: string;
  sectors: string[];
  capabilities: string[];
  synthetic: boolean;
}

export interface WorkspacePreferences {
  theme: 'light' | 'dark';
  defaultCurrency: string;
  defaultTimezone: string;
  defaultLanguage: string;
}

export interface WorkspaceState {
  version: number;
  organization: OrganizationProfile;
  opportunities: Opportunity[];
  evidenceLibrary: EvidenceRecord[];
  activeOpportunityId: string;
  auditLog: AuditEvent[];
  preferences: WorkspacePreferences;
}
