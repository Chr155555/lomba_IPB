"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  PauseCircle,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  RiskBadge,
  RunStatusBadge,
  StepStatusBadge,
  ToolCategoryBadge,
} from "@/components/status-badge";
import { useWorkspace } from "@/components/workspace-provider";
import { formatRupiah } from "@/lib/format";
import { SCENARIO_TEMPLATES } from "@/lib/mock-data";
import type { WorkflowStep } from "@/lib/types";

export function StudioView() {
  const {
    runs,
    activeRun,
    setActiveRunId,
    isSimulating,
    approvals,
    startScenarioRun,
    decideApproval,
  } = useWorkspace();

  const [selectedScenarioId, setSelectedScenarioId] = useState(
    SCENARIO_TEMPLATES[0].id
  );
  const [goalInput, setGoalInput] = useState(SCENARIO_TEMPLATES[0].goal);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [inlineNote, setInlineNote] = useState("");
  const [copiedBlock, setCopiedBlock] = useState<"req" | "res" | null>(null);

  const inspectedStep: WorkflowStep | undefined = useMemo(() => {
    if (!activeRun) return undefined;
    if (selectedStepId) {
      const found = activeRun.steps.find((s) => s.id === selectedStepId);
      if (found) return found;
    }
    return (
      activeRun.steps.find((s) => s.status === "menunggu_persetujuan") ??
      activeRun.steps.find((s) => s.status === "berjalan") ??
      activeRun.steps[0]
    );
  }, [activeRun, selectedStepId]);

  const linkedApproval = useMemo(() => {
    if (!activeRun?.approvalId) return undefined;
    return approvals.find((a) => a.id === activeRun.approvalId);
  }, [activeRun, approvals]);

  const handleSelectTemplate = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    const tpl = SCENARIO_TEMPLATES.find((s) => s.id === scenarioId);
    if (tpl) setGoalInput(tpl.goal);
  };

  const handleRunAgent = (e: React.FormEvent) => {
    e.preventDefault();
    startScenarioRun(selectedScenarioId, goalInput);
    setSelectedStepId(null);
    setInlineNote("");
  };

  const handleCopyJson = async (type: "req" | "res", payload: object) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedBlock(type);
      window.setTimeout(() => setCopiedBlock(null), 1600);
    } catch {
      // Clipboard opsional jika browser memblokir izin
    }
  };

  const renderStepNodeIcon = (status: WorkflowStep["status"]) => {
    switch (status) {
      case "selesai":
        return (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669] ring-1 ring-[#A7F3D0]">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        );
      case "berjalan":
        return (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FEF9C3] text-[#854D0E] ring-1 ring-[#FACC15]">
            <Loader2 className="h-4 w-4 animate-spin" />
          </span>
        );
      case "menunggu_persetujuan":
        return (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FACC15] text-[#141413] ring-2 ring-[#FEF08A]">
            <PauseCircle className="h-4 w-4" />
          </span>
        );
      case "revisi":
        return (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309] ring-1 ring-[#FCD34D]">
            <AlertCircle className="h-4 w-4" />
          </span>
        );
      case "ditolak":
        return (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF1F2] text-[#E11D48] ring-1 ring-[#FECDD3]">
            <XCircle className="h-4 w-4" />
          </span>
        );
      default:
        return (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F5] text-[#71717A] ring-1 ring-[#E4E4E7]">
            <Clock className="h-4 w-4" />
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl">
            Studio <span className="yellow-marker">Agen Otonom</span>
          </h1>
          <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
            Dekomposisi instruksi bisnis, eksekusi tool calling terstruktur, dan
            gerbang persetujuan manusia.
          </p>
        </div>
      </div>

      {/* Composer Instruksi Tingkat Tinggi */}
      <form
        onSubmit={handleRunAgent}
        className="rounded-3xl border border-[#E7E5E4] bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FACC15] text-[#141413]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#141413]">
                Instruksi Tujuan Bisnis (High-Level Goal)
              </h2>
              <p className="text-xs text-[#78716C]">
                Agen akan memecah instruksi menjadi sub-tugas dan berhenti di
                checkpoint manusia bila diperlukan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SCENARIO_TEMPLATES.map((tpl) => {
              const active = tpl.id === selectedScenarioId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#141413] text-[#FACC15]"
                      : "border border-[#E7E5E4] bg-[#FAFAF7] text-[#57534E] hover:border-[#FACC15] hover:text-[#141413]"
                  }`}
                >
                  {tpl.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
          <label className="flex-1">
            <span className="sr-only">Instruksi untuk agen AI</span>
            <textarea
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              rows={2}
              placeholder="Contoh: Audit stok menipis minggu ini, buat draf PO, lalu ajukan otorisasi transfer DP."
              className="w-full resize-none rounded-2xl border border-[#D6D3D1] bg-[#FAFAF7] px-4 py-3 text-sm leading-relaxed text-[#141413] outline-none transition placeholder:text-[#A8A29E] focus:border-[#EAB308] focus:bg-white focus:ring-2 focus:ring-[#FEF08A]"
            />
          </label>

          <button
            type="submit"
            disabled={isSimulating}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-6 text-sm font-extrabold text-[#141413] ring-1 ring-[#EAB308]/50 transition hover:bg-[#EAB308] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSimulating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengeksekusi...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Jalankan Agen Otonom
              </>
            )}
          </button>
        </div>
      </form>

      {/* Pemilih Sesi Aktif */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 text-xs font-semibold text-[#78716C]">
          Sesi:
        </span>
        {runs.map((run) => {
          const isCurrent = activeRun?.id === run.id;
          return (
            <button
              key={run.id}
              type="button"
              onClick={() => {
                setActiveRunId(run.id);
                setSelectedStepId(null);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                isCurrent
                  ? "border-[#EAB308] bg-[#FEF9C3] text-[#141413]"
                  : "border-[#E7E5E4] bg-white text-[#57534E] hover:bg-[#FAFAF7]"
              }`}
            >
              <span className="font-mono text-[11px]">{run.id}</span>
              <span className="max-w-[160px] truncate">{run.title}</span>
              {run.status === "menunggu_persetujuan" && (
                <span className="h-2 w-2 rounded-full bg-[#EAB308]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Kanvas Eksekusi Utama */}
      {activeRun && (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Pipeline Dekomposisi Sub-Tugas */}
          <div className="space-y-4 xl:col-span-7">
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F5F5F4] pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#78716C]">
                      {activeRun.id}
                    </span>
                    <RunStatusBadge status={activeRun.status} />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#141413]">
                    {activeRun.title}
                  </h3>
                  <p className="text-xs text-[#57534E]">{activeRun.goal}</p>
                </div>
                <span className="rounded-full bg-[#FAFAF7] px-3 py-1 text-xs font-semibold text-[#141413] ring-1 ring-[#E7E5E4]">
                  {activeRun.estimatedSavingsLabel}
                </span>
              </div>

              {/* Timeline Steps */}
              <div className="mt-5 space-y-3">
                {activeRun.steps.map((step, idx) => {
                  const isInspected = inspectedStep?.id === step.id;
                  const isPausedGate = step.status === "menunggu_persetujuan";

                  return (
                    <div key={step.id} className="relative">
                      {idx < activeRun.steps.length - 1 && (
                        <span
                          className="absolute left-4 top-9 bottom-[-12px] w-px bg-[#E7E5E4]"
                          aria-hidden="true"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedStepId(step.id)}
                        className={`relative flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                          isPausedGate
                            ? "border-[#FACC15] bg-[#FEFCE8]"
                            : isInspected
                              ? "border-[#EAB308] bg-[#FEFCE8]/55 ring-1 ring-[#FDE047]"
                              : "border-[#E7E5E4] bg-white hover:border-[#D6D3D1] hover:bg-[#FAFAF7]"
                        }`}
                      >
                        <div className="relative z-10 shrink-0">
                          {renderStepNodeIcon(step.status)}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#141413]">
                              <span className="mr-1.5 font-mono text-xs text-[#78716C]">
                                0{step.order}
                              </span>
                              {step.title}
                            </p>
                            <StepStatusBadge status={step.status} />
                          </div>

                          <p className="text-xs leading-relaxed text-[#57534E]">
                            {step.reasoning}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <ToolCategoryBadge category={step.category} />
                            <code className="rounded-md bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#27272A]">
                              {step.toolName}
                            </code>
                            <RiskBadge risk={step.risk} />
                            {step.durationLabel && (
                              <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
                                {step.durationLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inline Human-in-the-Loop Gate */}
            {linkedApproval && linkedApproval.status === "menunggu" && (
              <div className="animate-soft-in rounded-3xl border-2 border-[#FACC15] bg-[#FEFCE8] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FACC15] text-[#141413]">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#854D0E]">
                        Gerbang Persetujuan Manusia · {linkedApproval.id}
                      </p>
                      <h4 className="mt-0.5 text-base font-extrabold text-[#141413]">
                        {linkedApproval.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                        {linkedApproval.actionPreview}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/approvals?id=${linkedApproval.id}`}
                    className="rounded-full border border-[#EAB308]/40 bg-white px-3 py-1 text-xs font-bold text-[#141413] hover:bg-[#FEF9C3]"
                  >
                    Buka Detail Lengkap
                  </Link>
                </div>

                {linkedApproval.estimatedAmount && (
                  <div className="mt-4 rounded-xl border border-[#FDE047] bg-white px-4 py-2.5 text-xs">
                    <span className="text-[#57534E]">Nilai terdampak: </span>
                    <span className="font-extrabold text-[#141413] tabular-nums">
                      {formatRupiah(linkedApproval.estimatedAmount)}
                    </span>
                    <span className="text-[#78716C]">
                      {" "}
                      ({linkedApproval.estimatedImpactLabel})
                    </span>
                  </div>
                )}

                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={inlineNote}
                    onChange={(e) => setInlineNote(e.target.value)}
                    placeholder="Tambahkan catatan otorisasi (opsional), misal: Sudah dikonfirmasi via WA supplier"
                    className="w-full rounded-xl border border-[#FDE047] bg-white px-3.5 py-2.5 text-xs text-[#141413] outline-none placeholder:text-[#A8A29E] focus:border-[#EAB308] focus:ring-2 focus:ring-[#FEF08A]"
                  />

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        decideApproval(
                          linkedApproval.id,
                          "disetujui",
                          inlineNote
                        );
                        setInlineNote("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 py-2.5 text-xs font-extrabold text-[#141413] ring-1 ring-[#EAB308]/60 transition hover:bg-[#EAB308]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Setujui & Eksekusi Permanen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        decideApproval(
                          linkedApproval.id,
                          "revisi",
                          inlineNote || "Mohon sesuaikan parameter terlebih dahulu."
                        );
                        setInlineNote("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6D3D1] bg-white px-4 py-2.5 text-xs font-bold text-[#92400E] transition hover:border-[#F59E0B] hover:bg-[#FEF3C7]"
                    >
                      <AlertCircle className="h-4 w-4" />
                      Minta Revisi
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        decideApproval(
                          linkedApproval.id,
                          "ditolak",
                          inlineNote || "Eksekusi dibatalkan pemilik toko."
                        );
                        setInlineNote("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#FECDD3] bg-white px-4 py-2.5 text-xs font-bold text-[#9F1239] transition hover:bg-[#FFF1F2]"
                    >
                      <XCircle className="h-4 w-4" />
                      Tolak Aksi
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Panel Inspektor Tool Calling */}
          <aside className="xl:col-span-5">
            <div className="sticky top-22 rounded-3xl border border-[#E7E5E4] bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#F5F5F4] pb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#141413] text-[#FACC15]">
                    <Terminal className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#141413]">
                      Inspektor Tool Calling
                    </h3>
                    <p className="text-[11px] text-[#78716C]">
                      Parameter & respons terstruktur yang dikirim agen.
                    </p>
                  </div>
                </div>
                {inspectedStep && (
                  <ToolCategoryBadge category={inspectedStep.category} />
                )}
              </div>

              {inspectedStep ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAF7] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <code className="font-mono text-xs font-bold text-[#141413]">
                        {inspectedStep.toolName}()
                      </code>
                      <span className="rounded-md bg-[#141413] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FACC15]">
                        {inspectedStep.method}
                      </span>
                    </div>
                    <p className="clean-scroll mt-2 overflow-x-auto font-mono text-[11px] whitespace-nowrap text-[#57534E]">
                      {inspectedStep.endpoint}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[#57534E]">
                      <span>
                        Latensi:{" "}
                        <strong className="font-mono text-[#141413] tabular-nums">
                          {inspectedStep.status === "menunggu" ||
                          inspectedStep.status === "menunggu_persetujuan"
                            ? "—"
                            : `${inspectedStep.latencyMs} ms`}
                        </strong>
                      </span>
                      <span>
                        Kebijakan:{" "}
                        <strong className="text-[#141413]">
                          {inspectedStep.requiresApproval
                            ? "Wajib Persetujuan"
                            : "Otomatis"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Request JSON */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                        Parameter Request (JSON)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyJson("req", inspectedStep.requestPayload)
                        }
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-[#57534E] hover:bg-[#FEF9C3] hover:text-[#141413]"
                      >
                        {copiedBlock === "req" ? (
                          <Check className="h-3 w-3 text-[#059669]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedBlock === "req" ? "Disalin" : "Salin"}
                      </button>
                    </div>
                    <pre className="clean-scroll max-h-52 overflow-auto rounded-2xl border border-[#E7E5E4] bg-[#18181B] p-4 font-mono text-[11.5px] leading-relaxed text-[#F4F4F5]">
                      {JSON.stringify(inspectedStep.requestPayload, null, 2)}
                    </pre>
                  </div>

                  {/* Response JSON */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                        {inspectedStep.status === "menunggu_persetujuan"
                          ? "Pratinjau Respons (Menunggu HITL)"
                          : "Respons Sistem (JSON)"}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyJson("res", inspectedStep.responsePayload)
                        }
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-[#57534E] hover:bg-[#FEF9C3] hover:text-[#141413]"
                      >
                        {copiedBlock === "res" ? (
                          <Check className="h-3 w-3 text-[#059669]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedBlock === "res" ? "Disalin" : "Salin"}
                      </button>
                    </div>
                    <pre
                      className={`clean-scroll max-h-56 overflow-auto rounded-2xl border p-4 font-mono text-[11.5px] leading-relaxed ${
                        inspectedStep.status === "menunggu_persetujuan"
                          ? "border-[#FDE047] bg-[#FEFCE8] text-[#713F12]"
                          : "border-[#E7E5E4] bg-[#FAFAF7] text-[#141413]"
                      }`}
                    >
                      {JSON.stringify(
                        inspectedStep.status === "menunggu_persetujuan"
                          ? {
                              gate: "PAUSED_FOR_HUMAN_APPROVAL",
                              note: "Aksi permanen belum dikirim.",
                              preview_after_approve:
                                inspectedStep.responsePayload,
                            }
                          : inspectedStep.responsePayload,
                        null,
                        2
                      )}
                    </pre>
                  </div>
                </div>
              ) : (
                <p className="py-12 text-center text-xs text-[#78716C]">
                  Pilih salah satu sub-tugas di sebelah kiri untuk melihat detail
                  payload tool call.
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
