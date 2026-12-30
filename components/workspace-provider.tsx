"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { APP_CONFIG } from "@/lib/app-config";
import { formatTimeNow, makeTraceId } from "@/lib/format";
import {
  INITIAL_APPROVALS,
  INITIAL_LOGS,
  INITIAL_RUNS,
  INITIAL_TOOLS,
  SCENARIO_TEMPLATES,
} from "@/lib/mock-data";
import type {
  AgentRun,
  ApprovalItem,
  ApprovalStatus,
  ToolCallLog,
  ToolConnector,
  WorkflowStep,
} from "@/lib/types";

export interface ToastNotice {
  id: string;
  tone: "yellow" | "success" | "danger";
  title: string;
  description: string;
}

interface WorkspaceContextValue {
  runs: AgentRun[];
  activeRunId: string;
  activeRun: AgentRun | undefined;
  setActiveRunId: (id: string) => void;
  isSimulating: boolean;
  approvals: ApprovalItem[];
  pendingApprovalsCount: number;
  logs: ToolCallLog[];
  tools: ToolConnector[];
  toast: ToastNotice | null;
  dismissToast: () => void;
  startScenarioRun: (scenarioId: string, customGoal?: string) => string;
  decideApproval: (
    approvalId: string,
    decision: Exclude<ApprovalStatus, "menunggu">,
    note: string,
    adjustedAmount?: number
  ) => void;
  toggleToolPolicy: (toolId: string) => void;
  resetDemoData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [runs, setRuns] = useState<AgentRun[]>(INITIAL_RUNS);
  const [activeRunId, setActiveRunId] = useState<string>(INITIAL_RUNS[0].id);
  const [isSimulating, setIsSimulating] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [logs, setLogs] = useState<ToolCallLog[]>(INITIAL_LOGS);
  const [tools, setTools] = useState<ToolConnector[]>(INITIAL_TOOLS);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const runCounterRef = useRef(1043);
  const approvalCounterRef = useRef(2042);
  const logCounterRef = useRef(905);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const pushToast = useCallback(
    (tone: ToastNotice["tone"], title: string, description: string) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: String(Date.now()), tone, title, description });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearScheduledTimers]);

  const startScenarioRun = useCallback(
    (scenarioId: string, customGoal?: string): string => {
      clearScheduledTimers();
      const template =
        SCENARIO_TEMPLATES.find((s) => s.id === scenarioId) ??
        SCENARIO_TEMPLATES[0];

      const runId = `RUN-${runCounterRef.current++}`;
      const traceId = makeTraceId();
      const now = formatTimeNow();
      const goalText = customGoal?.trim() ? customGoal.trim() : template.goal;

      // Sinkronkan kebijakan HITL dengan toggle di halaman Katalog Aksi
      const mappedSteps: WorkflowStep[] = template.steps.map((s) => {
        const connector = tools.find((t) => t.name === s.toolName);
        const requiresApproval = connector
          ? connector.policy === "approval_required"
          : s.requiresApproval;
        return {
          ...s,
          requiresApproval,
          status: "menunggu",
        };
      });

      const newRun: AgentRun = {
        id: runId,
        scenarioId: template.id,
        title: template.title,
        goal: goalText,
        channel: template.channel,
        status: "berjalan",
        startedAt: now,
        updatedAt: now,
        estimatedSavingsLabel: template.estimatedSavingsLabel,
        steps: mappedSteps,
      };

      setRuns((prev) => [newRun, ...prev]);
      setActiveRunId(runId);
      setIsSimulating(true);
      pushToast(
        "yellow",
        `Agen ${runId} dimulai`,
        `Memecah instruksi menjadi ${mappedSteps.length} sub-tugas otonom.`
      );

      let elapsed = 450;

      const scheduleNextStep = (index: number) => {
        const step = mappedSteps[index];
        if (!step) {
          setRuns((prev) =>
            prev.map((r) =>
              r.id === runId
                ? { ...r, status: "selesai", updatedAt: formatTimeNow() }
                : r
            )
          );
          setIsSimulating(false);
          pushToast(
            "success",
            `${runId} selesai otomatis`,
            "Seluruh aksi berisiko rendah berhasil dieksekusi tanpa hambatan."
          );
          return;
        }

        const startTimer = window.setTimeout(() => {
          setRuns((prev) =>
            prev.map((r) => {
              if (r.id !== runId) return r;
              return {
                ...r,
                updatedAt: formatTimeNow(),
                steps: r.steps.map((s, idx) =>
                  idx === index ? { ...s, status: "berjalan" } : s
                ),
              };
            })
          );
        }, elapsed);
        timersRef.current.push(startTimer);

        elapsed += 950;

        if (step.requiresApproval) {
          const gateTimer = window.setTimeout(() => {
            const logId = `LOG-${logCounterRef.current++}`;
            const approvalId = `APR-${approvalCounterRef.current++}`;
            const ts = formatTimeNow();

            const newApproval: ApprovalItem = {
              id: approvalId,
              runId,
              stepId: step.id,
              status: "menunggu",
              requestedAt: ts,
              ...template.approvalDraft,
              toolName: step.toolName,
              endpoint: step.endpoint,
            };

            const holdLog: ToolCallLog = {
              id: logId,
              runId,
              runTitle: template.title,
              stepId: step.id,
              toolName: step.toolName,
              category: step.category,
              method: step.method,
              endpoint: step.endpoint,
              summary: `Ditahan di Gerbang Persetujuan (${approvalId})`,
              status: "ditahan",
              latencyMs: 0,
              timestamp: ts,
              traceId,
              actor: "Agen AI",
              requestPayload: step.requestPayload,
              responsePayload: {
                gate: "HUMAN_IN_THE_LOOP",
                approval_id: approvalId,
                state: "awaiting_owner_signature",
              },
            };

            setApprovals((prev) => [newApproval, ...prev]);
            setLogs((prev) => [holdLog, ...prev]);
            setRuns((prev) =>
              prev.map((r) => {
                if (r.id !== runId) return r;
                return {
                  ...r,
                  status: "menunggu_persetujuan",
                  approvalId,
                  updatedAt: ts,
                  steps: r.steps.map((s, idx) =>
                    idx === index
                      ? {
                          ...s,
                          status: "menunggu_persetujuan",
                          toolCallId: logId,
                        }
                      : s
                  ),
                };
              })
            );
            setIsSimulating(false);
            pushToast(
              "yellow",
              "Checkpoint Manusia Aktif",
              `${step.toolName} ditahan menunggu persetujuan Anda (${approvalId}).`
            );
          }, elapsed);
          timersRef.current.push(gateTimer);
          return;
        }

        const doneTimer = window.setTimeout(() => {
          const logId = `LOG-${logCounterRef.current++}`;
          const ts = formatTimeNow();

          const doneLog: ToolCallLog = {
            id: logId,
            runId,
            runTitle: template.title,
            stepId: step.id,
            toolName: step.toolName,
            category: step.category,
            method: step.method,
            endpoint: step.endpoint,
            summary: step.title,
            status: "sukses",
            latencyMs: step.latencyMs,
            timestamp: ts,
            traceId,
            actor: "Agen AI",
            requestPayload: step.requestPayload,
            responsePayload: step.responsePayload,
          };

          setLogs((prev) => [doneLog, ...prev]);
          setTools((prev) =>
            prev.map((t) =>
              t.name === step.toolName
                ? { ...t, callsToday: t.callsToday + 1 }
                : t
            )
          );
          setRuns((prev) =>
            prev.map((r) => {
              if (r.id !== runId) return r;
              return {
                ...r,
                updatedAt: ts,
                steps: r.steps.map((s, idx) =>
                  idx === index
                    ? {
                        ...s,
                        status: "selesai",
                        durationLabel: `${(step.latencyMs / 1000)
                          .toFixed(2)
                          .replace(".", ",")} dtk`,
                        toolCallId: logId,
                      }
                    : s
                ),
              };
            })
          );
        }, elapsed);
        timersRef.current.push(doneTimer);

        elapsed += 350;
        scheduleNextStep(index + 1);
      };

      scheduleNextStep(0);
      return runId;
    },
    [clearScheduledTimers, pushToast, tools]
  );

  const decideApproval = useCallback(
    (
      approvalId: string,
      decision: Exclude<ApprovalStatus, "menunggu">,
      note: string,
      adjustedAmount?: number
    ) => {
      const target = approvals.find((a) => a.id === approvalId);
      if (!target || target.status !== "menunggu") return;

      const ts = formatTimeNow();
      const traceId = makeTraceId();
      const cleanNote = note.trim();

      setApprovals((prev) =>
        prev.map((a) =>
          a.id === approvalId
            ? {
                ...a,
                status: decision,
                decidedAt: ts,
                decidedBy: APP_CONFIG.demoUser.name,
                reviewerNote: cleanNote || undefined,
                adjustedAmount: adjustedAmount ?? a.estimatedAmount,
              }
            : a
        )
      );

      const nextStepStatus =
        decision === "disetujui"
          ? "selesai"
          : decision === "revisi"
            ? "revisi"
            : "ditolak";

      const nextRunStatus =
        decision === "disetujui"
          ? "selesai"
          : decision === "revisi"
            ? "revisi"
            : "dibatalkan";

      const nextLogId = `LOG-${logCounterRef.current++}`;
      const decisionLog: ToolCallLog = {
        id: nextLogId,
        runId: target.runId,
        runTitle: target.title,
        stepId: target.stepId,
        toolName: target.toolName,
        category: "webhook",
        method: decision === "disetujui" ? "WEBHOOK" : "POST",
        endpoint: target.endpoint,
        summary:
          decision === "disetujui"
            ? `Disetujui oleh ${APP_CONFIG.demoUser.name} · aksi permanen dieksekusi`
            : decision === "revisi"
              ? `Diminta revisi oleh ${APP_CONFIG.demoUser.name}`
              : `Ditolak oleh ${APP_CONFIG.demoUser.name} · eksekusi dibatalkan`,
        status: decision === "disetujui" ? "sukses" : "dibatalkan",
        latencyMs: decision === "disetujui" ? 412 : 0,
        timestamp: ts,
        traceId,
        actor: "Manusia",
        requestPayload: {
          approval_id: approvalId,
          decision,
          reviewer: APP_CONFIG.demoUser.name,
          adjusted_amount_idr: adjustedAmount ?? target.estimatedAmount,
          note: cleanNote || "Tidak ada catatan tambahan",
        },
        responsePayload:
          decision === "disetujui"
            ? { http_status: 200, executed: true, audit_signed: true }
            : { http_status: 409, executed: false, action_halted: true },
      };

      setLogs((prev) => [decisionLog, ...prev]);

      if (decision === "disetujui") {
        setTools((prev) =>
          prev.map((t) =>
            t.name === target.toolName
              ? { ...t, callsToday: t.callsToday + 1 }
              : t
          )
        );
      }

      setRuns((prev) =>
        prev.map((r) => {
          if (r.id !== target.runId) return r;
          return {
            ...r,
            status: nextRunStatus,
            updatedAt: ts,
            steps: r.steps.map((s) =>
              s.id === target.stepId
                ? {
                    ...s,
                    status: nextStepStatus,
                    durationLabel:
                      decision === "disetujui" ? "0,41 dtk" : "Dihentikan",
                    toolCallId: nextLogId,
                  }
                : s
            ),
          };
        })
      );

      if (decision === "disetujui") {
        pushToast(
          "success",
          `${approvalId} disetujui & dieksekusi`,
          `Agen melanjutkan panggilan ${target.toolName} dan mencatat jejak audit.`
        );
      } else if (decision === "revisi") {
        pushToast(
          "yellow",
          `${approvalId} dikembalikan untuk revisi`,
          "Agen menahan eksekusi eksternal hingga parameter diperbarui."
        );
      } else {
        pushToast(
          "danger",
          `${approvalId} ditolak manusia`,
          "Tidak ada perubahan permanen atau transaksi yang dikirim."
        );
      }
    },
    [approvals, pushToast]
  );

  const toggleToolPolicy = useCallback(
    (toolId: string) => {
      setTools((prev) =>
        prev.map((tool) => {
          if (tool.id !== toolId) return tool;
          const nextPolicy =
            tool.policy === "auto" ? "approval_required" : "auto";
          pushToast(
            nextPolicy === "approval_required" ? "yellow" : "success",
            `Kebijakan ${tool.name} diperbarui`,
            nextPolicy === "approval_required"
              ? "Sekarang wajib melewati Gerbang Persetujuan Manusia."
              : "Sekarang dapat dieksekusi otomatis oleh agen."
          );
          return { ...tool, policy: nextPolicy };
        })
      );
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    clearScheduledTimers();
    setRuns(INITIAL_RUNS);
    setActiveRunId(INITIAL_RUNS[0].id);
    setApprovals(INITIAL_APPROVALS);
    setLogs(INITIAL_LOGS);
    setTools(INITIAL_TOOLS);
    setIsSimulating(false);
    pushToast(
      "yellow",
      "Data simulasi direset",
      "Siap digunakan ulang untuk demonstrasi atau rekaman video."
    );
  }, [clearScheduledTimers, pushToast]);

  const pendingApprovalsCount = useMemo(
    () => approvals.filter((a) => a.status === "menunggu").length,
    [approvals]
  );

  const activeRun = useMemo(
    () => runs.find((r) => r.id === activeRunId) ?? runs[0],
    [activeRunId, runs]
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      runs,
      activeRunId,
      activeRun,
      setActiveRunId,
      isSimulating,
      approvals,
      pendingApprovalsCount,
      logs,
      tools,
      toast,
      dismissToast,
      startScenarioRun,
      decideApproval,
      toggleToolPolicy,
      resetDemoData,
    }),
    [
      runs,
      activeRunId,
      activeRun,
      isSimulating,
      approvals,
      pendingApprovalsCount,
      logs,
      tools,
      toast,
      dismissToast,
      startScenarioRun,
      decideApproval,
      toggleToolPolicy,
      resetDemoData,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace harus digunakan di dalam WorkspaceProvider");
  }
  return ctx;
}
