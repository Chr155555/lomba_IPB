/**
 * Konfigurasi utama identitas produk.
 * Ubah bagian ini jika tim sudah menentukan nama aplikasi atau segmen pelanggan final.
 */
export const APP_CONFIG = {
  brandName: "Karsa",
  brandSuffix: "AI",
  tagline: "Kolaborasi Agen AI & Kendali Manusia untuk UMKM Digital",
  competitionBadge: "GDGoc IPB Tech League",
  themeLabel: "Agentic Era: Human-AI Collaboration",
  primaryCustomer: "Pemilik UMKM & Merchant Multi-Channel",
  demoUser: {
    name: "Nadia Putri",
    role: "Pemilik Toko · Kopi & Pantry",
    initials: "NP",
  },
  modeLabel: "Simulasi Frontend (Mock Data)",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
} as const;
