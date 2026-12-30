"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  PauseCircle,
  Play,
  Search,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  X,
} from "lucide-react";
import { RunStatusBadge, ToolCategoryBadge } from "@/components/status-badge";
import { useWorkspace } from "@/components/workspace-provider";
import { SCENARIO_TEMPLATES } from "@/lib/mock-data";
import type { AgentRun, WorkflowStep } from "@/lib/types";

type MenuTab = "semua" | "menunggu_persetujuan" | "selesai";

const CATEGORY_FILTERS = [
  { key: "semua", label: "Semua Alur" },
  { key: "restock-po", label: "Pengadaan & PO" },
  { key: "fraud-refund", label: "Refund & Fraud" },
  { key: "bundle-promo", label: "Harga & Promo" },
] as const;

function getStepChipClass(status: WorkflowStep["status"]): string {
  switch (status) {
    case "selesai":
      return "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]";
    case "menunggu_persetujuan":
      return "bg-[#FACC15] text-[#141413] border-[#EAB308]";
    case "berjalan":
      return "bg-[#FEF9C3] text-[#713F12] border-[#FDE047]";
    case "revisi":
      return "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]";
    case "ditolak":
      return "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]";
    default:
      return "bg-white text-[#78716C] border-[#E7E5E4]";
  }
}

function StepMiniPreview({ run }: { run: AgentRun }) {
  const completedCount = run.steps.filter((s) => s.status === "selesai").length;
  const pct = Math.round((completedCount / Math.max(run.steps.length, 1)) * 100);

  return (
    <div className="relative flex h-[116px] w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-[#E7E5E4] bg-[#FAFAF7] p-3 sm:w-[208px]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold tracking-wider text-[#78716C] uppercase">
          Alur Sub-Tugas
        </span>
        <span className="font-mono text-[10px] font-extrabold text-[#141413] tabular-nums">
          {completedCount}/{run.steps.length}
        </span>
      </div>

      {/* Deretan node langkah */}
      <div className="grid grid-cols-4 gap-1.5">
        {run.steps.slice(0, 4).map((step) => (
          <div
            key={step.id}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border py-1.5 font-mono text-[10px] font-bold ${getStepChipClass(
              step.status
            )}`}
            title={step.title}
          >
            <span>0{step.order}</span>
            {step.status === "selesai" ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : step.status === "menunggu_persetujuan" ? (
              <PauseCircle className="h-3 w-3" />
            ) : (
              <Clock className="h-3 w-3" />
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="rounded bg-[#141413] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#FACC15]">
          {run.id}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E7E5E4]">
          <div
            className="h-full rounded-full bg-[#FACC15] transition-all"
            style={{ width: `${Math.max(pct, 15)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function OverviewView() {
  const router = useRouter();
  const {
    runs,
    approvals,
    tools,
    pendingApprovalsCount,
    setActiveRunId,
    startScenarioRun,
  } = useWorkspace();

  const [menuTab, setMenuTab] = useState<MenuTab>("semua");
  const [categoryKey, setCategoryKey] = useState<string>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [bannerIdx, setBannerIdx] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);

  const rankingRef = useRef<HTMLDivElement>(null);

  const pendingApprovals = useMemo(
    () => approvals.filter((a) => a.status === "menunggu"),
    [approvals]
  );

  const bannerItems = useMemo(() => {
    if (pendingApprovals.length > 0) {
      return pendingApprovals.map((a) => ({
        id: a.id,
        label: `${a.categoryLabel} · ${a.id}`,
        title: a.title,
        impact: a.estimatedImpactLabel,
        source: a.toolName,
        href: `/approvals?id=${a.id}`,
        cta: "Tinjau HITL",
        isUrgent: true,
      }));
    }
    return [
      {
        id: "all-clear",
        label: "Status Keamanan Agen",
        title: "Seluruh gerbang persetujuan manusia telah diselesaikan",
        impact: "Tidak ada transaksi atau webhook kritis yang sedang tertahan",
        source: "Karsa Guardrail",
        href: "/studio",
        cta: "Jalankan Skenario",
        isUrgent: false,
      },
    ];
  }, [pendingApprovals]);

  useEffect(() => {
    if (bannerItems.length <= 1 || bannerPaused) return;
    const timer = window.setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % bannerItems.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [bannerItems.length, bannerPaused]);

  const safeBannerIdx = bannerIdx % bannerItems.length;
  const activeBanner = bannerItems[safeBannerIdx] ?? bannerItems[0];

  const displayedRuns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return runs
      .filter((run) => {
        if (menuTab === "menunggu_persetujuan" && run.status !== "menunggu_persetujuan") {
          return false;
        }
        if (menuTab === "selesai" && run.status !== "selesai") {
          return false;
        }
        if (categoryKey !== "semua" && run.scenarioId !== categoryKey) {
          return false;
        }
        if (!q) return true;
        return (
          run.id.toLowerCase().includes(q) ||
          run.title.toLowerCase().includes(q) ||
          run.goal.toLowerCase().includes(q) ||
          run.channel.toLowerCase().includes(q) ||
          run.steps.some((s) => s.toolName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.status === "menunggu_persetujuan" && b.status !== "menunggu_persetujuan") {
          return -1;
        }
        if (b.status === "menunggu_persetujuan" && a.status !== "menunggu_persetujuan") {
          return 1;
        }
        return 0;
      });
  }, [categoryKey, menuTab, runs, searchQuery]);

  const scrollRankings = (dir: "left" | "right") => {
    if (!rankingRef.current) return;
    rankingRef.current.scrollBy({
      left: dir === "left" ? -260 : 260,
      behavior: "smooth",
    });
  };

  const handleOpenRun = (runId: string) => {
    setActiveRunId(runId);
    router.push("/studio");
  };

  const handleQuickLaunch = (scenarioId: string) => {
    startScenarioRun(scenarioId);
    router.push("/studio");
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      {/* Sidebar Filter Ringkas (gaya SuaraWarga) */}
      <aside className="w-full shrink-0 space-y-4 lg:sticky lg:top-22 lg:w-[236px]">
        {/* Menu Utama Card */}
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3.5 shadow-2xs">
          <p className="px-2 pb-2 text-[10px] font-bold tracking-wider text-[#A8A29E] uppercase">
            Menu Utama
          </p>
          <div className="space-y-1">
            {[
              {
                key: "semua" as const,
                label: "Semua Sesi Agen",
                icon: TrendingUp,
                count: runs.length,
              },
              {
                key: "menunggu_persetujuan" as const,
                label: "Menunggu HITL",
                icon: ShieldAlert,
                count: pendingApprovalsCount,
              },
              {
                key: "selesai" as const,
                label: "Selesai Dieksekusi",
                icon: CheckCircle2,
                count: runs.filter((r) => r.status === "selesai").length,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = menuTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMenuTab(tab.key)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    isActive
                      ? "bg-[#FACC15] text-[#141413] ring-1 ring-[#EAB308]/50"
                      : "text-[#57534E] hover:bg-[#FAFAF7] hover:text-[#141413]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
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
        </div>

        {/* Kategori Alur Card */}
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3.5 shadow-2xs">
          <p className="px-2 pb-2 text-[10px] font-bold tracking-wider text-[#A8A29E] uppercase">
            Kategori Alur Kerja
          </p>
          <div className="space-y-1">
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = categoryKey === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategoryKey(cat.key)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                    isActive
                      ? "bg-[#FEF9C3] font-bold text-[#141413] ring-1 ring-[#FDE047]"
                      : "font-medium text-[#57534E] hover:bg-[#FAFAF7] hover:text-[#141413]"
                  }`}
                >
                  <span>{cat.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#141413]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Peluncur Skenario Cepat */}
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3.5 shadow-2xs">
          <p className="px-2 pb-2 text-[10px] font-bold tracking-wider text-[#A8A29E] uppercase">
            Simulasi Cepat
          </p>
          <div className="space-y-1.5">
            {SCENARIO_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleQuickLaunch(tpl.id)}
                className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAFAF7] px-3 py-2 text-left text-xs font-semibold text-[#141413] transition hover:border-[#FACC15] hover:bg-[#FEFCE8]"
              >
                <span className="truncate">{tpl.shortLabel}</span>
                <Play className="h-3 w-3 shrink-0 fill-current text-[#78716C] group-hover:text-[#141413]" />
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Kolom Konten Utama */}
      <div className="min-w-0 flex-1 space-y-6">
        {/* 1. Banner Pemberitahuan Checkpoint HITL (gaya AnnouncementBanner SuaraWarga) */}
        <section
          onMouseEnter={() => setBannerPaused(true)}
          onMouseLeave={() => setBannerPaused(false)}
          className="space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold tracking-tight text-[#141413]">
              Pemberitahuan Gerbang Persetujuan (HITL)
            </h2>
            <span className="hidden rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#713F12] ring-1 ring-[#FDE047] sm:inline-flex">
              Agentic Era · Human-AI Collaboration
            </span>
          </div>

          <div
            className={`flex flex-col items-start justify-between gap-4 rounded-2xl border p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5 ${
              activeBanner.isUrgent
                ? "border-[#FDE047] bg-[#FEFCE8]"
                : "border-[#E7E5E4] bg-white"
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  activeBanner.isUrgent
                    ? "bg-[#FACC15] text-[#141413] ring-1 ring-[#EAB308]/40"
                    : "bg-[#ECFDF5] text-[#059669]"
                }`}
              >
                {activeBanner.isUrgent ? (
                  <ShieldAlert className="h-6 w-6" strokeWidth={2.2} />
                ) : (
                  <ShieldCheck className="h-6 w-6" strokeWidth={2.2} />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <span className="block font-mono text-[11px] font-semibold text-[#78716C]">
                  {activeBanner.label}
                </span>
                <h3 className="truncate text-sm font-extrabold text-[#141413] sm:text-base">
                  {activeBanner.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[#57534E]">
                  <span className="font-bold text-[#141413]">Dampak:</span>{" "}
                  {activeBanner.impact}{" "}
                  <span className="text-[#A8A29E]">
                    — {activeBanner.source}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
              {bannerItems.length > 1 && (
                <div className="flex items-center gap-1.5 pr-1">
                  {bannerItems.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBannerIdx(i)}
                      className={`h-1.5 cursor-pointer rounded-full transition-all ${
                        safeBannerIdx === i
                          ? "w-5 bg-[#141413]"
                          : "w-1.5 bg-[#D6D3D1] hover:bg-[#A8A29E]"
                      }`}
                      aria-label={`Tampilkan pemberitahuan ${i + 1}`}
                    />
                  ))}
                </div>
              )}

              <Link
                href={activeBanner.href}
                className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#141413] ring-1 ring-[#EAB308]/40 transition hover:bg-[#EAB308]"
              >
                {activeBanner.cta}
              </Link>

              {bannerItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setBannerIdx((prev) => (prev + 1) % bannerItems.length)
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D6D3D1] bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#141413] transition hover:bg-[#FAFAF7]"
                >
                  <span>Selanjutnya</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[#78716C]" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 2. Indeks Kesiapan Tool & Agen (gaya CityRanking SuaraWarga) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold tracking-tight text-[#141413]">
              Indeks Performa &amp; Kebijakan Tool AI
            </h2>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollRankings("left")}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#57534E] transition hover:border-[#FACC15] hover:bg-[#FEFCE8] hover:text-[#141413]"
                aria-label="Geser kiri"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollRankings("right")}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#57534E] transition hover:border-[#FACC15] hover:bg-[#FEFCE8] hover:text-[#141413]"
                aria-label="Geser kanan"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div
            ref={rankingRef}
            className="clean-scroll flex items-stretch gap-3 overflow-x-auto pb-2 scroll-smooth"
          >
            {tools.map((tool, index) => {
              const isProtected = tool.policy === "approval_required";
              const reliability = Math.max(92, 100 - (index % 4) * 2);

              return (
                <Link
                  key={tool.id}
                  href="/tools"
                  className={`flex min-w-[218px] max-w-[238px] shrink-0 flex-1 flex-col justify-between space-y-2.5 rounded-2xl border bg-white p-3.5 shadow-2xs transition hover:border-[#FACC15] ${
                    isProtected ? "border-[#FDE047]" : "border-[#E7E5E4]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                          isProtected
                            ? "bg-[#FACC15] text-[#141413]"
                            : "bg-[#F4F4F5] text-[#52525B]"
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-xs font-bold leading-tight text-[#141413]">
                          {tool.displayName}
                        </h3>
                        <p className="truncate font-mono text-[10px] text-[#78716C]">
                          {tool.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <ToolCategoryBadge category={tool.category} />
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          isProtected
                            ? "border-[#FDE047] bg-[#FEF9C3] text-[#713F12]"
                            : "border-[#E7E5E4] bg-[#FAFAF7] text-[#57534E]"
                        }`}
                      >
                        {isProtected ? "Wajib HITL" : "Otomatis"}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-[#78716C]">
                          Keberhasilan:
                        </span>
                        <span className="font-bold text-[#141413] tabular-nums">
                          {reliability}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F5F5F4]">
                        <div
                          className="h-full rounded-full bg-[#FACC15]"
                          style={{ width: `${reliability}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-[#F5F5F4] pt-2">
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="block text-[#A8A29E]">Latensi</span>
                        <strong className="font-mono text-xs font-bold text-[#141413] tabular-nums">
                          {tool.avgLatencyMs} ms
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[#A8A29E]">Panggilan</span>
                        <strong className="font-mono text-xs font-bold text-[#141413] tabular-nums">
                          {tool.callsToday}
                        </strong>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-[#78716C]">Status:</span>
                      <span
                        className={`font-bold ${
                          isProtected ? "text-[#A16207]" : "text-[#059669]"
                        }`}
                      >
                        {isProtected ? "Terproteksi" : "Aktif"}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Search Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari sesi agen, tool call, RUN ID, atau kanal marketplace..."
            className="w-full rounded-2xl border border-[#E7E5E4] bg-white py-3 pr-10 pl-11 text-sm text-[#141413] shadow-2xs outline-none transition placeholder:text-[#A8A29E] focus:border-[#EAB308] focus:ring-2 focus:ring-[#FEF08A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#78716C] hover:bg-[#F5F5F4]"
              aria-label="Hapus pencarian"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 4. Info Jumlah & Urutan */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
          <span>
            Menampilkan{" "}
            <strong className="font-bold text-[#141413] tabular-nums">
              {displayedRuns.length}
            </strong>{" "}
            sesi eksekusi agen
          </span>
          <span className="font-medium text-[#57534E]">
            Urutan:{" "}
            <strong className="text-[#141413]">Prioritas Checkpoint HITL</strong>
          </span>
        </div>

        {/* 5. Feed Kartu Sesi Agen (gaya card laporan SuaraWarga) */}
        <section className="space-y-4">
          {displayedRuns.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E5E4] bg-white px-6 py-14 text-center">
              <Layers className="mx-auto h-9 w-9 text-[#A8A29E]" />
              <p className="mt-3 text-sm font-bold text-[#141413]">
                Tidak ada sesi yang cocok
              </p>
              <p className="mt-1 text-xs text-[#78716C]">
                Ubah filter di sebelah kiri atau mulai simulasi baru di Studio
                Agen.
              </p>
            </div>
          ) : (
            displayedRuns.map((run) => {
              const completedSteps = run.steps.filter(
                (s) => s.status === "selesai"
              ).length;
              const isPaused = run.status === "menunggu_persetujuan";
              const primaryTool =
                run.steps.find((s) => s.status === "menunggu_persetujuan")
                  ?.toolName ?? run.steps[run.steps.length - 1]?.toolName;

              return (
                <article
                  key={run.id}
                  className={`overflow-hidden rounded-2xl border bg-white p-4 shadow-2xs transition hover:border-[#FACC15] sm:p-5 ${
                    isPaused ? "border-[#FDE047]" : "border-[#E7E5E4]"
                  }`}
                >
                  {/* Top chips + Status */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[#E7E5E4] bg-[#FAFAF7] px-2.5 py-0.5 text-[11px] font-semibold text-[#141413]">
                        {run.channel}
                      </span>
                      <span className="rounded-full border border-[#FDE047] bg-[#FEFCE8] px-2.5 py-0.5 text-[11px] font-bold text-[#713F12]">
                        {run.estimatedSavingsLabel}
                      </span>
                    </div>
                    <RunStatusBadge status={run.status} />
                  </div>

                  {/* Body: Preview Step + Konten */}
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <StepMiniPreview run={run} />

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold leading-snug text-[#141413]">
                          {run.title}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-[#78716C]">
                          {run.startedAt} WIB · {completedSteps}/
                          {run.steps.length} sub-tugas selesai
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#57534E] sm:text-[13px]">
                          {run.goal}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Footer bar */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F5F4] pt-3">
                    <span className="text-xs text-[#78716C]">
                      Tool terakhir:{" "}
                      <code className="font-mono text-[11px] font-bold text-[#141413]">
                        {primaryTool}
                      </code>
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {isPaused && run.approvalId && (
                        <Link
                          href={`/approvals?id=${run.approvalId}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#141413] ring-1 ring-[#EAB308]/40 transition hover:bg-[#EAB308]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Tinjau HITL
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenRun(run.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D6D3D1] bg-white px-3.5 py-1.5 text-xs font-bold whitespace-nowrap text-[#141413] transition hover:border-[#FACC15] hover:bg-[#FEFCE8]"
                      >
                        <span>Detail</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
