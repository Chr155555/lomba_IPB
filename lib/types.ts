export type ToolCategory = "database" | "api" | "document" | "webhook";

export type RiskLevel = "rendah" | "sedang" | "kritis";

export type StepStatus =
  | "menunggu"
  | "berjalan"
  | "selesai"
  | "menunggu_persetujuan"
  | "revisi"
  | "ditolak";

export type RunStatus =
  | "berjalan"
  | "menunggu_persetujuan"
  | "selesai"
  | "revisi"
  | "dibatalkan";

export type ApprovalStatus = "menunggu" | "disetujui" | "revisi" | "ditolak";

export type ToolPolicy = "auto" | "approval_required";

export interface ToolCallLog {
  id: string;
  runId: string;
  runTitle: string;
  stepId: string;
  toolName: string;
  category: ToolCategory;
  method: "SELECT" | "GET" | "POST" | "PUT" | "WEBHOOK";
  endpoint: string;
  summary: string;
  status: "berjalan" | "sukses" | "ditahan" | "dibatalkan";
  latencyMs: number;
  timestamp: string;
  traceId: string;
  actor: "Agen AI" | "Manusia";
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
}

export interface WorkflowStep {
  id: string;
  order: number;
  title: string;
  reasoning: string;
  toolName: string;
  category: ToolCategory;
  risk: RiskLevel;
  requiresApproval: boolean;
  status: StepStatus;
  durationLabel?: string;
  toolCallId?: string;
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
  method: "SELECT" | "GET" | "POST" | "PUT" | "WEBHOOK";
  endpoint: string;
  latencyMs: number;
}

export interface ApprovalLineItem {
  label: string;
  detail: string;
  before?: string;
  after: string;
  amount?: number;
}

export interface ApprovalItem {
  id: string;
  runId: string;
  stepId: string;
  title: string;
  categoryLabel: string;
  risk: RiskLevel;
  status: ApprovalStatus;
  requestedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  agentReason: string;
  actionPreview: string;
  toolName: string;
  endpoint: string;
  estimatedImpactLabel: string;
  estimatedAmount?: number;
  adjustedAmount?: number;
  minAdjustment?: number;
  maxAdjustment?: number;
  adjustmentLabel?: string;
  lineItems: ApprovalLineItem[];
  reviewerNote?: string;
}

export interface AgentRun {
  id: string;
  scenarioId: string;
  title: string;
  goal: string;
  channel: string;
  status: RunStatus;
  startedAt: string;
  updatedAt: string;
  estimatedSavingsLabel: string;
  steps: WorkflowStep[];
  approvalId?: string;
}

export interface ScenarioTemplate {
  id: string;
  shortLabel: string;
  title: string;
  goal: string;
  channel: string;
  estimatedSavingsLabel: string;
  riskLabel: RiskLevel;
  steps: Omit<WorkflowStep, "status" | "toolCallId" | "durationLabel">[];
  approvalDraft: Omit<
    ApprovalItem,
    "id" | "runId" | "stepId" | "status" | "requestedAt"
  >;
}

export interface ToolConnector {
  id: string;
  name: string;
  displayName: string;
  category: ToolCategory;
  description: string;
  endpoint: string;
  policy: ToolPolicy;
  defaultRisk: RiskLevel;
  status: "terhubung" | "simulasi";
  callsToday: number;
  avgLatencyMs: number;
}

export interface DailyActivityPoint {
  day: string;
  autoActions: number;
  humanApprovals: number;
}
