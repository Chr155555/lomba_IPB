"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Bell,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/app-config";
import { useWorkspace } from "./workspace-provider";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/studio", label: "Studio Agen", icon: Bot },
  {
    href: "/approvals",
    label: "Persetujuan",
    icon: ShieldCheck,
    showBadge: true,
  },
  { href: "/logs", label: "Log & Audit", icon: Activity },
  { href: "/tools", label: "Katalog Aksi", icon: Wrench },
];

function BrandMark() {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FACC15] text-[#141413] ring-1 ring-[#EAB308]/50 transition-transform group-hover:scale-105">
        <Zap className="h-4.5 w-4.5 fill-[#141413]" strokeWidth={2.3} />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-base font-extrabold tracking-tight text-[#141413]">
          {APP_CONFIG.brandName}
        </span>
        <span className="hidden text-xs font-bold tracking-wide text-[#CA8A04] sm:inline">
          — AGENTIC AI
        </span>
      </div>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const {
    approvals,
    logs,
    pendingApprovalsCount,
    resetDemoData,
    toast,
    dismissToast,
  } = useWorkspace();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const recentNotices = [
    ...approvals
      .filter((a) => a.status === "menunggu")
      .map((a) => ({
        id: a.id,
        title: `Perlu Otorisasi: ${a.title}`,
        message: a.estimatedImpactLabel,
        time: a.requestedAt,
        href: `/approvals?id=${a.id}`,
        tone: "pending" as const,
      })),
    ...logs.slice(0, 4).map((l) => ({
      id: l.id,
      title: l.toolName,
      message: l.summary,
      time: l.timestamp,
      href: "/logs",
      tone:
        l.status === "sukses"
          ? ("done" as const)
          : l.status === "ditahan"
            ? ("pending" as const)
            : ("alert" as const),
    })),
  ].slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#141413]">
      {/* Sticky Top Navbar (gaya SuaraWarga & TiketKu, base putih + highlight kuning) */}
      <header className="sticky top-0 z-40 border-b border-[#E7E5E4] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandMark />

          {/* Navigasi Desktop */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Menu utama"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-all ${
                    isActive
                      ? "border border-[#FDE047] bg-[#FEF9C3] font-bold text-[#141413]"
                      : "border border-transparent font-medium text-[#57534E] hover:bg-[#FAFAF7] hover:text-[#141413]"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? "text-[#141413]" : "text-[#78716C]"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.showBadge && pendingApprovalsCount > 0 && (
                    <span className="ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#FACC15] px-1 py-0.2 text-[10px] font-extrabold text-[#141413] tabular-nums ring-1 ring-[#EAB308]/50">
                      {pendingApprovalsCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Aksi Kanan */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-4 py-2 text-xs font-extrabold whitespace-nowrap text-[#141413] ring-1 ring-[#EAB308]/50 transition hover:bg-[#EAB308]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Jalankan Agen</span>
              <span className="sm:hidden">Agen</span>
            </Link>

            {/* Notifikasi Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-full border border-[#E7E5E4] bg-white p-2 text-[#57534E] transition hover:bg-[#FEFCE8] hover:text-[#141413]"
                aria-label="Notifikasi agen dan persetujuan"
              >
                <Bell className="h-4 w-4" />
                {pendingApprovalsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#FACC15] text-[9px] font-extrabold text-[#141413] ring-2 ring-white tabular-nums">
                    {pendingApprovalsCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="animate-soft-in absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-[#E7E5E4] bg-white py-2.5 shadow-xl sm:w-88">
                  <div className="flex items-center justify-between border-b border-[#F5F5F4] px-4 py-2">
                    <span className="text-xs font-bold text-[#141413]">
                      Notifikasi Sistem
                    </span>
                    <span className="rounded-full bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-bold text-[#713F12] tabular-nums">
                      {pendingApprovalsCount} tertahan
                    </span>
                  </div>
                  <div className="clean-scroll max-h-72 divide-y divide-[#F5F5F4] overflow-y-auto">
                    {recentNotices.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href}
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-2.5 px-4 py-3 transition hover:bg-[#FEFCE8]"
                      >
                        <div className="mt-0.5 shrink-0">
                          {n.tone === "done" ? (
                            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                          ) : n.tone === "alert" ? (
                            <AlertTriangle className="h-4 w-4 text-[#E11D48]" />
                          ) : (
                            <Clock className="h-4 w-4 text-[#CA8A04]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-[#141413]">
                              {n.title}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-[#A8A29E] tabular-nums">
                              {n.time}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#57534E]">
                            {n.message}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="border-t border-[#F5F5F4] px-4 pt-2.5 text-center">
                    <Link
                      href="/approvals"
                      onClick={() => setNotifOpen(false)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#141413] hover:text-[#A16207]"
                    >
                      Buka Gerbang Persetujuan
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill */}
            <div className="hidden items-center gap-1.5 rounded-full border border-[#E7E5E4] bg-[#FAFAF7] py-1 pr-3 pl-1.5 sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#141413] text-[10px] font-bold text-[#FACC15]">
                {APP_CONFIG.demoUser.initials}
              </span>
              <span className="max-w-[100px] truncate text-xs font-semibold text-[#141413]">
                {APP_CONFIG.demoUser.name.split(" ")[0]}
              </span>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              className="rounded-full border border-[#E7E5E4] bg-white p-2 text-[#57534E] transition hover:border-[#FACC15] hover:bg-[#FEFCE8] hover:text-[#141413]"
              title="Reset Data Simulasi"
              aria-label="Reset data simulasi"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile Submenu Pills */}
        <div className="clean-scroll flex items-center gap-1.5 overflow-x-auto border-t border-[#F5F5F4] bg-[#FAFAF7] px-4 py-2 md:hidden">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? "border-[#EAB308] bg-[#FACC15] text-[#141413]"
                    : "border-[#E7E5E4] bg-white text-[#57534E]"
                }`}
              >
                {item.label}
                {item.showBadge && pendingApprovalsCount > 0 && (
                  <span className="rounded-full bg-[#141413] px-1.5 text-[10px] font-bold text-[#FACC15] tabular-nums">
                    {pendingApprovalsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Footer Bersih Multi-Kolom (gaya TiketKu & SuaraWarga, base putih + aksen kuning) */}
      <footer className="mt-16 border-t border-[#E7E5E4] bg-white">
        <div className="h-1 w-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#FEF9C3]" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {/* Kolom Brand */}
          <div className="space-y-4 lg:col-span-2">
            <BrandMark />
            <p className="max-w-sm text-sm leading-relaxed text-[#57534E]">
              Ruang kerja kolaborasi{" "}
              <span className="font-semibold text-[#141413]">
                Agen AI &amp; Kendali Manusia
              </span>{" "}
              untuk pemilik UMKM dan merchant multi-channel di sektor ekonomi
              digital.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE047] bg-[#FEFCE8] px-3 py-1 text-xs font-semibold text-[#713F12]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
              {APP_CONFIG.modeLabel}
            </div>
          </div>

          {/* Kolom Navigasi */}
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold tracking-widest text-[#141413] uppercase">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-sm text-[#57534E]">
              <li>
                <Link href="/" className="transition hover:text-[#141413]">
                  Beranda &amp; Aktivitas
                </Link>
              </li>
              <li>
                <Link
                  href="/studio"
                  className="transition hover:text-[#141413]"
                >
                  Studio Agen
                </Link>
              </li>
              <li>
                <Link
                  href="/approvals"
                  className="transition hover:text-[#141413]"
                >
                  Gerbang Persetujuan
                </Link>
              </li>
              <li>
                <Link href="/logs" className="transition hover:text-[#141413]">
                  Log &amp; Audit
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom Kompetisi & Teknis */}
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold tracking-widest text-[#141413] uppercase">
              Sistem &amp; Lomba
            </h4>
            <ul className="space-y-2.5 text-sm text-[#57534E]">
              <li>
                <Link href="/tools" className="transition hover:text-[#141413]">
                  Katalog Aksi &amp; HITL
                </Link>
              </li>
              <li>{APP_CONFIG.competitionBadge}</li>
              <li>{APP_CONFIG.themeLabel}</li>
              <li>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="cursor-pointer transition hover:text-[#141413]"
                >
                  Reset Data Demo
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E7E5E4] bg-[#FAFAF7]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#78716C] sm:flex-row sm:px-6 lg:px-8">
            <span>
              &copy; 2026 {APP_CONFIG.brandName} {APP_CONFIG.brandSuffix} — Hak
              Cipta Dilindungi.
            </span>
            <span className="font-semibold text-[#141413]">
              {APP_CONFIG.competitionBadge} · Software Development
            </span>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-soft-in fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border bg-white p-4 shadow-lg"
          style={{
            borderColor:
              toast.tone === "yellow"
                ? "#FACC15"
                : toast.tone === "success"
                  ? "#6EE7B7"
                  : "#FDA4AF",
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                toast.tone === "yellow"
                  ? "bg-[#FEF9C3] text-[#854D0E]"
                  : toast.tone === "success"
                    ? "bg-[#ECFDF5] text-[#059669]"
                    : "bg-[#FFF1F2] text-[#E11D48]"
              }`}
            >
              {toast.tone === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#141413]">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
                {toast.description}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              className="rounded-lg p-1 text-[#78716C] hover:bg-[#F5F5F4]"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
