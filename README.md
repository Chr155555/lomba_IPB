# Karsa AI — Frontend Workspace (GDGoc IPB Tech League)

Antarmuka web kolaborasi **Agen AI & Kendali Manusia (Human-in-the-Loop)** untuk pemilik UMKM dan merchant multi-channel dalam ekonomi digital.

> **Status saat ini:** Tahap perancangan **frontend** (tanpa backend). Seluruh skenario, tool calling, dan gerbang persetujuan berjalan menggunakan simulasi data lokal melalui `lib/mock-data.ts` dengan kontrak endpoint siap integrasi pada `lib/agent-service.ts`.

## 1. Key Features

- **Ringkasan Operasional (`/`)**: KPI kolaborasi agen, grafik aktivitas 7 hari (aksi otomatis vs checkpoint manusia), antrean persetujuan kritis, dan peluncur cepat skenario.
- **Studio Agen Otonom (`/studio`)**: Input instruksi bisnis tingkat tinggi, visualisasi dekomposisi sub-tugas (`reasoning pipeline`), **Inspektor Tool Calling** (parameter & respons JSON terstruktur), serta **Gerbang Persetujuan inline**.
- **Gerbang Persetujuan Manusia (`/approvals`)**: Kotak masuk khusus aksi berisiko dengan filter status, pratinjau dampak permanen, tabel rincian item, slider penyesuaian nominal DP, catatan audit, dan tombol `Setujui & Eksekusi Permanen`, `Minta Revisi`, atau `Tolak Aksi`.
- **Log & Audit Trail (`/logs`)**: Pencarian dan filter log kuery database, API, dokumen, dan webhook berdasarkan kategori/status, panel inspeksi payload JSON, serta ekspor ke file `.json`.
- **Katalog Aksi & Kebijakan HITL (`/tools`)**: Daftar konektor tool dengan sakelar kebijakan interaktif antara **Otomatis** dan **Wajib Persetujuan Manusia**.

## 2. Tech Stack

- **Framework**: Next.js `16.5.3` (App Router, Turbopack)
- **Library UI**: React `19.3.1`, TypeScript `5`
- **Styling**: Tailwind CSS `4.3.3` (tema base putih `#FFFFFF` dengan highlight kuning `#FACC15`)
- **Ikon**: `lucide-react`
- **Font**: Plus Jakarta Sans & JetBrains Mono (`next/font/google`)

## 3. System Prerequisites

- Node.js `>= 20` (diuji pada `v22.22.1`)
- npm `>= 10`

## 4. Environment Variables

Pada mode simulasi frontend saat ini, **tidak ada variabel lingkungan wajib**. Saat backend tim sudah siap dihubungkan, buat file `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

Kontrak endpoint yang diharapkan frontend tersedia di `lib/agent-service.ts`.

## 5. Getting Started

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser. Untuk build produksi:

```bash
npm run build
npm run start
```

## 6. Usage Example

1. Buka **Studio Agen** (`/studio`).
2. Pilih skenario **Audit Stok & PO** (atau **Audit Refund & Fraud** / **Promo Bundling & Harga**).
3. Klik **Jalankan Agen Otonom** dan amati sub-tugas berjalan berurutan beserta panggilan tool (`query_inventory_db`, `fetch_supplier_prices_api`, `create_po_document`).
4. Agen akan berhenti otomatis pada langkah kritis (`trigger_payment_webhook`) di **Gerbang Persetujuan Manusia**.
5. Tinjau rincian di panel inline atau halaman **Gerbang Persetujuan** (`/approvals`), tambahkan catatan opsional, lalu klik **Setujui & Eksekusi Permanen** (atau `Minta Revisi` / `Tolak Aksi`).
6. Periksa jejak keputusan dan payload JSON di halaman **Log & Audit** (`/logs`).
7. Ubah batas kendali manusia di **Katalog Aksi** (`/tools`) untuk menguji perbedaan perilaku eksekusi otomatis vs wajib persetujuan.

## 7. Demo Credentials

Versi frontend saat ini dapat diakses langsung **tanpa login** dengan profil demo bawaan (`Nadia Putri · Pemilik Toko · Kopi & Pantry`).

## 8. Rebranding Cepat

Ubah nama aplikasi, tagline, atau profil demo pada satu file: `lib/app-config.ts`.

## 9. License & Acknowledgments

Dikembangkan untuk kompetisi **GDGoc IPB Tech League — Software Development** dengan tema *"Agentic Era: Human-AI Collaboration in the Digital Economy"*.
