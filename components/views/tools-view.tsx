"use client";

import { Code2, ShieldCheck, Zap } from "lucide-react";
import { RiskBadge, ToolCategoryBadge } from "@/components/status-badge";
import { useWorkspace } from "@/components/workspace-provider";
import { AGENT_API_ENDPOINTS } from "@/lib/agent-service";

export function ToolsView() {
  const { tools, toggleToolPolicy } = useWorkspace();
  const protectedCount = tools.filter(
    (t) => t.policy === "approval_required"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl">
          Katalog Aksi &amp; <span className="yellow-marker">Kebijakan HITL</span>
        </h1>
        <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
          Atur batas kendali manusia antara eksekusi otomatis dan wajib
          persetujuan.
        </p>
      </div>

      {/* Penjelasan Kebijakan HITL */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-[#FDE047] bg-[#FEFCE8] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-extrabold text-[#141413]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Konfigurasi Batas Kendali Manusia
          </div>
          <h2 className="text-lg font-extrabold text-[#141413]">
            Atur tool mana yang berjalan otomatis dan mana yang wajib Anda
            setujui.
          </h2>
          <p className="text-xs leading-relaxed text-[#57534E]">
            Perubahan kebijakan langsung berlaku ketika Anda menjalankan skenario
            baru di halaman Studio Agen.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[#FDE047] bg-white px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold text-[#78716C]">
              Wajib Persetujuan
            </p>
            <p className="text-2xl font-extrabold text-[#141413] tabular-nums">
              {protectedCount}
              <span className="ml-1 text-sm font-bold text-[#78716C]">
                / {tools.length}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Grid Konektor */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => {
          const isProtected = tool.policy === "approval_required";

          return (
            <article
              key={tool.id}
              className={`flex flex-col justify-between rounded-3xl border bg-white p-5 transition ${
                isProtected
                  ? "border-[#FACC15] ring-1 ring-[#FEF08A]"
                  : "border-[#E7E5E4]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ToolCategoryBadge category={tool.category} />
                    <RiskBadge risk={tool.defaultRisk} />
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#52525B]">
                    {tool.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#141413]">
                    {tool.displayName}
                  </h3>
                  <code className="mt-1 inline-block rounded bg-[#FAFAF7] px-1.5 py-0.5 font-mono text-[11px] text-[#57534E]">
                    {tool.name}
                  </code>
                </div>

                <p className="text-xs leading-relaxed text-[#57534E]">
                  {tool.description}
                </p>

                <div className="clean-scroll overflow-x-auto rounded-xl border border-[#F5F5F4] bg-[#FAFAF7] px-3 py-2 font-mono text-[10.5px] whitespace-nowrap text-[#78716C]">
                  {tool.endpoint}
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-[#F5F5F4] pt-4">
                <div className="flex items-center justify-between text-[11px] text-[#57534E] tabular-nums">
                  <span>
                    Panggilan hari ini:{" "}
                    <strong className="text-[#141413]">
                      {tool.callsToday}
                    </strong>
                  </span>
                  <span>
                    Avg latensi:{" "}
                    <strong className="text-[#141413]">
                      {tool.avgLatencyMs} ms
                    </strong>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141413]">
                    {isProtected ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-[#CA8A04]" />
                        Wajib Persetujuan
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 text-[#78716C]" />
                        Otomatis
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isProtected}
                    aria-label={`Wajib persetujuan untuk ${tool.displayName}`}
                    onClick={() => toggleToolPolicy(tool.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-[#FACC15] ${
                      isProtected
                        ? "border-[#EAB308] bg-[#FACC15]"
                        : "border-[#D6D3D1] bg-[#E7E5E4]"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                        isProtected ? "translate-x-5.5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Catatan Handoff Backend */}
      <section className="rounded-3xl border border-[#E7E5E4] bg-white p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#141413] text-[#FACC15]">
            <Code2 className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <h3 className="text-sm font-extrabold text-[#141413]">
              Kontrak Endpoint untuk Integrasi Backend Tim
            </h3>
            <p className="text-xs leading-relaxed text-[#57534E]">
              Antarmuka ini sengaja dipisahkan dari logika server melalui{" "}
              <code className="rounded bg-[#FAFAF7] px-1.5 py-0.5 font-mono text-[11px] text-[#141413]">
                lib/agent-service.ts
              </code>
              . Saat backend siap, cukup sambungkan keempat endpoint berikut:
            </p>
            <div className="grid gap-2 pt-1 sm:grid-cols-2">
              {[
                { method: "POST", path: AGENT_API_ENDPOINTS.createRun },
                {
                  method: "POST",
                  path: AGENT_API_ENDPOINTS.decideApproval(":id"),
                },
                {
                  method: "PATCH",
                  path: AGENT_API_ENDPOINTS.updateToolPolicy(":id"),
                },
                { method: "GET", path: AGENT_API_ENDPOINTS.listLogs },
              ].map((ep) => (
                <div
                  key={ep.path}
                  className="flex items-center gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAFAF7] px-3 py-2 font-mono text-[11px]"
                >
                  <span className="rounded bg-[#FEF9C3] px-1.5 py-0.5 font-bold text-[#713F12] ring-1 ring-[#FDE047]">
                    {ep.method}
                  </span>
                  <span className="truncate text-[#141413]">{ep.path}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
