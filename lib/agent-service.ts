import { APP_CONFIG } from "./app-config";
import type { ApprovalStatus, ToolPolicy } from "./types";

/**
 * Kontrak adapter frontend -> backend.
 * Saat ini aplikasi berjalan 100% di sisi client (mock simulation).
 * Rekan tim backend cukup mengganti isi fungsi di bawah dengan fetch() ke endpoint asli.
 */
export const AGENT_API_ENDPOINTS = {
  createRun: `${APP_CONFIG.apiBaseUrl}/agent/runs`,
  decideApproval: (approvalId: string) =>
    `${APP_CONFIG.apiBaseUrl}/approvals/${approvalId}/decision`,
  updateToolPolicy: (toolId: string) =>
    `${APP_CONFIG.apiBaseUrl}/tools/${toolId}/policy`,
  listLogs: `${APP_CONFIG.apiBaseUrl}/audit-logs`,
} as const;

export interface CreateRunRequest {
  scenarioId: string;
  goal: string;
}

export interface ApprovalDecisionRequest {
  approvalId: string;
  decision: Exclude<ApprovalStatus, "menunggu">;
  note: string;
  adjustedAmount?: number;
}

export interface UpdateToolPolicyRequest {
  toolId: string;
  policy: ToolPolicy;
}

/**
 * Simulasi jeda jaringan lokal agar alur UI terasa realistis seperti pemanggilan API sungguhan.
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
