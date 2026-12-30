import type {
  ApprovalStatus,
  RiskLevel,
  RunStatus,
  StepStatus,
  ToolCategory,
} from "./types";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimeNow(): string {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .replace(/\./g, ":");
}

export function makeTraceId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TRC-${code}`;
}

export const RUN_STATUS_META: Record<
  RunStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  berjalan: {
    label: "Agen Berjalan",
    badgeClass: "bg-[#FEF9C3] text-[#713F12] border-[#FDE047]",
    dotClass: "bg-[#EAB308] animate-pulse",
  },
  menunggu_persetujuan: {
    label: "Menunggu Persetujuan",
    badgeClass: "bg-[#FACC15] text-[#141413] border-[#EAB308]",
    dotClass: "bg-[#141413]",
  },
  selesai: {
    label: "Selesai Dieksekusi",
    badgeClass: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
    dotClass: "bg-[#10B981]",
  },
  revisi: {
    label: "Perlu Revisi",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
    dotClass: "bg-[#D97706]",
  },
  dibatalkan: {
    label: "Dihentikan Manusia",
    badgeClass: "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]",
    dotClass: "bg-[#E11D48]",
  },
};

export const STEP_STATUS_META: Record<
  StepStatus,
  { label: string; badgeClass: string }
> = {
  menunggu: {
    label: "Antrean",
    badgeClass: "bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]",
  },
  berjalan: {
    label: "Mengeksekusi",
    badgeClass: "bg-[#FEF9C3] text-[#713F12] border-[#FDE047]",
  },
  selesai: {
    label: "Berhasil",
    badgeClass: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  },
  menunggu_persetujuan: {
    label: "Checkpoint HITL",
    badgeClass: "bg-[#FACC15] text-[#141413] border-[#EAB308]",
  },
  revisi: {
    label: "Diminta Revisi",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
  },
  ditolak: {
    label: "Ditolak",
    badgeClass: "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]",
  },
};

export const APPROVAL_STATUS_META: Record<
  ApprovalStatus,
  { label: string; badgeClass: string }
> = {
  menunggu: {
    label: "Menunggu Otorisasi",
    badgeClass: "bg-[#FACC15] text-[#141413] border-[#EAB308]",
  },
  disetujui: {
    label: "Disetujui",
    badgeClass: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  },
  revisi: {
    label: "Minta Revisi",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
  },
  ditolak: {
    label: "Ditolak",
    badgeClass: "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]",
  },
};

export const RISK_META: Record<
  RiskLevel,
  { label: string; badgeClass: string }
> = {
  rendah: {
    label: "Risiko Rendah",
    badgeClass: "bg-[#F4F4F5] text-[#3F3F46] border-[#E4E4E7]",
  },
  sedang: {
    label: "Risiko Sedang",
    badgeClass: "bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]",
  },
  kritis: {
    label: "Aksi Kritis",
    badgeClass: "bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]",
  },
};

export const TOOL_CATEGORY_META: Record<
  ToolCategory,
  { label: string; shortLabel: string; className: string }
> = {
  database: {
    label: "Basis Data",
    shortLabel: "DB",
    className: "bg-[#F4F4F5] text-[#18181B] border-[#E4E4E7]",
  },
  api: {
    label: "API Eksternal",
    shortLabel: "API",
    className: "bg-[#FEF9C3] text-[#713F12] border-[#FDE047]",
  },
  document: {
    label: "Dokumen",
    shortLabel: "DOC",
    className: "bg-[#FAFAFA] text-[#3F3F46] border-[#D4D4D8]",
  },
  webhook: {
    label: "Webhook",
    shortLabel: "WH",
    className: "bg-[#18181B] text-[#FACC15] border-[#18181B]",
  },
};
