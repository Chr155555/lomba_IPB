"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { ApprovalStatusBadge, RiskBadge } from "@/components/status-badge";
import { useWorkspace } from "@/components/workspace-provider";
import { formatRupiah } from "@/lib/format";
import type { ApprovalStatus } from "@/lib/types";

type FilterTab = "semua" | ApprovalStatus;

export function ApprovalsView({ initialId }: { initialId?: string | null }) {
  const { approvals, decideApproval, setActiveRunId } = useWorkspace();
  const [filter, setFilter] = useState<FilterTab>("semua");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialId ??
      approvals.find((a) => a.status === "menunggu")?.id ??
      approvals[0]?.id ??
      null
  );
  const [reviewerNote, setReviewerNote] = useState("");
  const [adjustedInput, setAdjustedInput] = useState<Record<string, number>>({});

  const filteredApprovals = useMemo(() => {
    if (filter === "semua") return approvals;
    return approvals.filter((a) => a.status === filter);
  }, [approvals, filter]);

  const activeApproval = useMemo(() => {
    return (
      filteredApprovals.find((a) => a.id === selectedId) ??
      filteredApprovals[0] ??
      null
    );
  }, [filteredApprovals, selectedId]);

  const currentAdjustedAmount = activeApproval
    ? (adjustedInput[activeApproval.id] ??
      activeApproval.adjustedAmount ??
      activeApproval.estimatedAmount)
    : undefined;

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    {
      key: "semua",
      label: "Semua",
      count: approvals.length,
    },
    {
      key: "menunggu",
      label: "Menunggu",
      count: approvals.filter((a) => a.status === "menunggu").length,
    },
    {
      key: "disetujui",
      label: "Disetujui",
      count: approvals.filter((a) => a.status === "disetujui").length,
    },
    {
      key: "revisi",
      label: "Revisi",
      count: approvals.filter((a) => a.status === "revisi").length,
    },
    {
      key: "ditolak",
      label: "Ditolak",
      count: approvals.filter((a) => a.status === "ditolak").length,
    },
  ];

  const handleDecision = (decision: Exclude<ApprovalStatus, "menunggu">) => {
    if (!activeApproval) return;
    decideApproval(
      activeApproval.id,
      decision,
      reviewerNote,
      currentAdjustedAmount
    );
    setReviewerNote("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl">
          Gerbang <span className="yellow-marker">Persetujuan Manusia</span>
        </h1>
        <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
          Tinjau dampak permanen sebelum agen mengeksekusi transaksi atau
          webhook berisiko.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const isActive = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                isActive
                  ? "border-[#EAB308] bg-[#FACC15] text-[#141413]"
                  : "border-[#E7E5E4] bg-white text-[#57534E] hover:bg-[#FAFAF7]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  isActive
                    ? "bg-[#141413] text-[#FACC15]"
                    : "bg-[#F4F4F5] text-[#52525B]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredApprovals.length === 0 ? (
        <div className="rounded-3xl border border-[#E7E5E4] bg-white px-6 py-16 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#10B981]" />
          <h3 className="mt-3 text-base font-extrabold text-[#141413]">
            Tidak ada item pada kategori ini
          </h3>
          <p className="mt-1 text-xs text-[#78716C]">
            Coba pilih tab lain atau jalankan skenario baru di Studio Agen.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Daftar Antrean */}
          <div className="space-y-3 lg:col-span-4">
            {filteredApprovals.map((item) => {
              const isSelected = activeApproval?.id === item.id;
              const isPending = item.status === "menunggu";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`relative w-full overflow-hidden rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[#EAB308] bg-[#FEFCE8] ring-1 ring-[#FDE047]"
                      : "border-[#E7E5E4] bg-white hover:bg-[#FAFAF7]"
                  }`}
                >
                  {isPending && (
                    <span
                      className="absolute inset-y-0 left-0 w-1.5 bg-[#FACC15]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex items-start justify-between gap-2 pl-1">
                    <span className="font-mono text-[11px] font-semibold text-[#78716C]">
                      {item.id} · {item.requestedAt}
                    </span>
                    <RiskBadge risk={item.risk} />
                  </div>
                  <h3 className="mt-2 pl-1 text-sm font-bold text-[#141413]">
                    {item.title}
                  </h3>
                  <p className="mt-1 pl-1 text-xs text-[#57534E]">
                    {item.estimatedImpactLabel}
                  </p>
                  <div className="mt-3 flex items-center justify-between pl-1">
                    <ApprovalStatusBadge status={item.status} />
                    <span className="font-mono text-[10px] text-[#78716C]">
                      {item.runId}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Checkpoint */}
          {activeApproval && (
            <section className="space-y-5 rounded-3xl border border-[#E7E5E4] bg-white p-6 lg:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F5F5F4] pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#FAFAF7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#141413] ring-1 ring-[#E7E5E4]">
                      {activeApproval.id}
                    </span>
                    <ApprovalStatusBadge status={activeApproval.status} />
                    <RiskBadge risk={activeApproval.risk} />
                  </div>
                  <h2 className="text-xl font-extrabold tracking-tight text-[#141413]">
                    {activeApproval.title}
                  </h2>
                  <p className="text-xs text-[#78716C]">
                    Kategori: {activeApproval.categoryLabel} · Diajukan pukul{" "}
                    {activeApproval.requestedAt} WIB
                  </p>
                </div>

                <Link
                  href="/studio"
                  onClick={() => setActiveRunId(activeApproval.runId)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E4] bg-[#FAFAF7] px-3.5 py-1.5 text-xs font-bold text-[#141413] transition hover:border-[#FACC15] hover:bg-[#FEFCE8]"
                >
                  Lihat Alur {activeApproval.runId}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Alasan AI vs Dampak */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAF7] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                    Penalaran Agen AI
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#141413]">
                    {activeApproval.agentReason}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#FDE047] bg-[#FEFCE8] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#854D0E]">
                    Dampak Eksekusi Permanen
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#141413]">
                    {activeApproval.actionPreview}
                  </p>
                  <code className="clean-scroll mt-2.5 block overflow-x-auto rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-[#57534E] ring-1 ring-[#FDE047]">
                    {activeApproval.toolName} → {activeApproval.endpoint}
                  </code>
                </div>
              </div>

              {/* Tabel Rincian Item */}
              <div className="overflow-hidden rounded-2xl border border-[#E7E5E4]">
                <div className="border-b border-[#E7E5E4] bg-[#FAFAF7] px-4 py-2.5">
                  <h3 className="text-xs font-bold text-[#141413]">
                    Rincian Transaksi / Perubahan Data
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F5F5F4] text-[11px] font-semibold text-[#78716C]">
                        <th className="px-4 py-2.5">Item</th>
                        <th className="px-4 py-2.5">Detail</th>
                        <th className="px-4 py-2.5 text-right">Perubahan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5F5F4]">
                      {activeApproval.lineItems.map((line) => (
                        <tr key={line.label} className="bg-white">
                          <td className="px-4 py-3 font-bold text-[#141413]">
                            {line.label}
                          </td>
                          <td className="px-4 py-3 text-[#57534E]">
                            {line.detail}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                            {line.before && (
                              <span className="mr-2 text-[#A8A29E] line-through">
                                {line.before}
                              </span>
                            )}
                            <span className="rounded bg-[#FEF9C3] px-2 py-0.5 font-bold text-[#141413]">
                              {line.after}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Kontrol Keputusan */}
              {activeApproval.status === "menunggu" ? (
                <div className="space-y-4 rounded-2xl border-2 border-[#FACC15] bg-[#FEFCE8] p-5">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#141413]">
                    <ShieldCheck className="h-5 w-5 text-[#A16207]" />
                    Validasi & Tanda Tangan Keputusan Manusia
                  </div>

                  {activeApproval.estimatedAmount &&
                    activeApproval.minAdjustment &&
                    activeApproval.maxAdjustment && (
                      <div className="space-y-2 rounded-xl border border-[#FDE047] bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <label
                            htmlFor="adjust-slider"
                            className="font-bold text-[#141413]"
                          >
                            {activeApproval.adjustmentLabel ??
                              "Penyesuaian Nominal"}
                          </label>
                          <span className="font-mono text-sm font-extrabold text-[#141413] tabular-nums">
                            {formatRupiah(
                              currentAdjustedAmount ??
                                activeApproval.estimatedAmount
                            )}
                          </span>
                        </div>
                        <input
                          id="adjust-slider"
                          type="range"
                          min={activeApproval.minAdjustment}
                          max={activeApproval.maxAdjustment}
                          step={50000}
                          value={
                            currentAdjustedAmount ??
                            activeApproval.estimatedAmount
                          }
                          onChange={(e) =>
                            setAdjustedInput((prev) => ({
                              ...prev,
                              [activeApproval.id]: Number(e.target.value),
                            }))
                          }
                          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#FEF08A] accent-[#141413]"
                        />
                        <div className="flex justify-between font-mono text-[10px] text-[#78716C] tabular-nums">
                          <span>{formatRupiah(activeApproval.minAdjustment)}</span>
                          <span>{formatRupiah(activeApproval.maxAdjustment)}</span>
                        </div>
                      </div>
                    )}

                  <label className="block">
                    <span className="text-xs font-bold text-[#141413]">
                      Catatan Audit (Opsional)
                    </span>
                    <textarea
                      value={reviewerNote}
                      onChange={(e) => setReviewerNote(e.target.value)}
                      rows={2}
                      placeholder="Tuliskan alasan persetujuan, permintaan revisi, atau penolakan..."
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#FDE047] bg-white px-3.5 py-2.5 text-sm text-[#141413] outline-none placeholder:text-[#A8A29E] focus:border-[#EAB308] focus:ring-2 focus:ring-[#FEF08A]"
                    />
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleDecision("disetujui")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#141413] ring-1 ring-[#EAB308]/60 transition hover:bg-[#EAB308]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Setujui & Eksekusi Permanen
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision("revisi")}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#D6D3D1] bg-white px-4 py-2.5 text-sm font-bold text-[#92400E] transition hover:border-[#F59E0B] hover:bg-[#FEF3C7]"
                    >
                      <AlertCircle className="h-4 w-4" />
                      Minta Revisi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision("ditolak")}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#FECDD3] bg-white px-4 py-2.5 text-sm font-bold text-[#9F1239] transition hover:bg-[#FFF1F2]"
                    >
                      <XCircle className="h-4 w-4" />
                      Tolak Aksi
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAF7] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#141413]">
                      Keputusan Telah Direkam
                    </h4>
                    <ApprovalStatusBadge status={activeApproval.status} />
                  </div>
                  <p className="mt-2 text-xs text-[#57534E]">
                    Diputuskan oleh{" "}
                    <strong className="text-[#141413]">
                      {activeApproval.decidedBy}
                    </strong>{" "}
                    pada pukul {activeApproval.decidedAt} WIB
                    {activeApproval.adjustedAmount && (
                      <>
                        {" "}
                        · Nominal final:{" "}
                        <strong className="text-[#141413] tabular-nums">
                          {formatRupiah(activeApproval.adjustedAmount)}
                        </strong>
                      </>
                    )}
                  </p>
                  {activeApproval.reviewerNote && (
                    <p className="mt-2.5 rounded-xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-xs italic text-[#141413]">
                      &ldquo;{activeApproval.reviewerNote}&rdquo;
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
