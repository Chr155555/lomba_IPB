"use client";

import { useMemo, useState } from "react";
import { Download, Search, X } from "lucide-react";
import { ToolCategoryBadge } from "@/components/status-badge";
import { useWorkspace } from "@/components/workspace-provider";
import type { ToolCallLog, ToolCategory } from "@/lib/types";

const LOG_STATUS_STYLE: Record<ToolCallLog["status"], { label: string; cls: string }> = {
  sukses: {
    label: "Sukses",
    cls: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  },
  ditahan: {
    label: "Ditahan HITL",
    cls: "bg-[#FACC15] text-[#141413] border-[#EAB308]",
  },
  berjalan: {
    label: "Berjalan",
    cls: "bg-[#FEF9C3] text-[#713F12] border-[#FDE047]",
  },
  dibatalkan: {
    label: "Dibatalkan",
    cls: "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]",
  },
};

export function LogsView() {
  const { logs } = useWorkspace();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"semua" | ToolCategory>("semua");
  const [statusFilter, setStatusFilter] = useState<"semua" | ToolCallLog["status"]>("semua");
  const [selectedLogId, setSelectedLogId] = useState<string | null>(logs[0]?.id ?? null);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((log) => {
      if (categoryFilter !== "semua" && log.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "semua" && log.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        log.toolName.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q) ||
        log.runId.toLowerCase().includes(q) ||
        log.traceId.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, logs, query, statusFilter]);

  const selectedLog = useMemo(
    () => filteredLogs.find((l) => l.id === selectedLogId) ?? null,
    [filteredLogs, selectedLogId]
  );

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(filteredLogs, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karsa-audit-logs.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl">
          Log Tool Calls &amp; <span className="yellow-marker">Audit Trail</span>
        </h1>
        <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
          Jejak lengkap kuery database, panggilan API, dokumen, webhook, serta
          keputusan manusia.
        </p>
      </div>

      {/* Toolbar Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E5E4] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tool, Trace ID, atau RUN ID..."
            className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAFAF7] py-2 pr-3 pl-10 text-xs text-[#141413] outline-none transition placeholder:text-[#A8A29E] focus:border-[#EAB308] focus:bg-white focus:ring-2 focus:ring-[#FEF08A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "semua", label: "Semua Tool" },
              { key: "database", label: "Database" },
              { key: "api", label: "API" },
              { key: "document", label: "Dokumen" },
              { key: "webhook", label: "Webhook" },
            ] as const
          ).map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategoryFilter(cat.key)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                categoryFilter === cat.key
                  ? "border-[#EAB308] bg-[#FACC15] text-[#141413]"
                  : "border-[#E7E5E4] bg-white text-[#57534E] hover:bg-[#FAFAF7]"
              }`}
            >
              {cat.label}
            </button>
          ))}

          <select
            aria-label="Filter status log"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "semua" | ToolCallLog["status"])
            }
            className="rounded-full border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] outline-none focus:border-[#EAB308]"
          >
            <option value="semua">Semua Status</option>
            <option value="sukses">Sukses</option>
            <option value="ditahan">Ditahan HITL</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D3D1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#141413] transition hover:border-[#FACC15] hover:bg-[#FEFCE8]"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor JSON
          </button>
        </div>
      </div>

      {/* Tabel & Inspector */}
      <div className="space-y-6">
        <div className="overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7E5E4] bg-[#FAFAF7] text-[11px] font-bold text-[#78716C]">
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Tool Call</th>
                  <th className="px-4 py-3">Ringkasan</th>
                  <th className="px-4 py-3">Aktor</th>
                  <th className="px-4 py-3 text-right">Latensi</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F4]">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-xs text-[#78716C]"
                    >
                      Tidak ada log yang cocok dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const isSelected = selectedLog?.id === log.id;
                    const st = LOG_STATUS_STYLE[log.status];

                    return (
                      <tr
                        key={log.id}
                        onClick={() => setSelectedLogId(log.id)}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? "bg-[#FEFCE8]"
                            : "bg-white hover:bg-[#FAFAF7]"
                        }`}
                      >
                        <td className="px-4 py-3 font-mono text-[11px] whitespace-nowrap text-[#57534E] tabular-nums">
                          {log.timestamp}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <ToolCategoryBadge category={log.category} />
                            <code className="font-mono text-[11px] font-semibold text-[#141413]">
                              {log.toolName}
                            </code>
                          </div>
                        </td>
                        <td className="max-w-[260px] truncate px-4 py-3 text-[#141413]">
                          {log.summary}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              log.actor === "Manusia"
                                ? "bg-[#141413] text-[#FACC15]"
                                : "bg-[#F4F4F5] text-[#3F3F46]"
                            }`}
                          >
                            {log.actor}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[11px] whitespace-nowrap text-[#57534E] tabular-nums">
                          {log.latencyMs > 0 ? `${log.latencyMs} ms` : "—"}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}
                          >
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel Detail JSON */}
        {selectedLog && (
          <aside className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
            <div className="flex items-start justify-between gap-2 border-b border-[#F5F5F4] pb-3.5">
              <div>
                <span className="font-mono text-[11px] font-semibold text-[#78716C]">
                  {selectedLog.id} · {selectedLog.traceId} · {selectedLog.runId}
                </span>
                <h3 className="mt-0.5 font-mono text-sm font-bold text-[#141413]">
                  {selectedLog.toolName}()
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLogId(null)}
                className="rounded-lg p-1 text-[#78716C] hover:bg-[#F5F5F4]"
                aria-label="Tutup panel detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="clean-scroll overflow-x-auto rounded-xl border border-[#E7E5E4] bg-[#FAFAF7] px-3.5 py-2.5 font-mono text-[11px] whitespace-nowrap text-[#57534E]">
                <span className="mr-2 rounded bg-[#141413] px-1.5 py-0.5 font-bold text-[#FACC15]">
                  {selectedLog.method}
                </span>
                {selectedLog.endpoint}
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                    Request Payload
                  </p>
                  <pre className="clean-scroll max-h-56 overflow-auto rounded-2xl bg-[#18181B] p-3.5 font-mono text-[11px] leading-relaxed text-[#F4F4F5]">
                    {JSON.stringify(selectedLog.requestPayload, null, 2)}
                  </pre>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                    Response Payload
                  </p>
                  <pre className="clean-scroll max-h-56 overflow-auto rounded-2xl border border-[#E7E5E4] bg-[#FAFAF7] p-3.5 font-mono text-[11px] leading-relaxed text-[#141413]">
                    {JSON.stringify(selectedLog.responsePayload, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
