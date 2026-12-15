# Visit Flow — Prototype Manajemen Kunjungan Lapangan

Prototype aplikasi web (**frontend + backend**) untuk membantu tim lapangan dan koordinator sales mencatat, memantau, dan memfilter rencana kunjungan ke berbagai entitas **B2G** dan **B2B** menggunakan data seed fiktif.

---

## 1. Prasyarat & Cara Menjalankan

### Prasyarat

- **Node.js `>= 22.5.0`** (diuji pada Node `v24.16.0`) — diperlukan karena backend menggunakan modul bawaan `node:sqlite`.
- **npm** (`>= 10`).

### A. Menjalankan Backend (`http://localhost:4000`)

```bash
cd backend
npm install
npm run dev
```

Saat dijalankan pertama kali, backend otomatis membuat database SQLite lokal di `backend/data/visit-flow.db`, membuat tabel, dan mengisi data seed fiktif (`users`, `entities`, `visit_activities`).

> Untuk reset data ke seed awal: hentikan server backend, hapus `backend/data/visit-flow.db*`, lalu jalankan `npm run dev` kembali.

### B. Menjalankan Frontend (`http://localhost:5173`)

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

Vite sudah dikonfigurasi dengan proxy `/api` → `http://localhost:4000`, sehingga frontend langsung terhubung ke backend secara lokal.

### C. Menjalankan Pengujian & Build

```bash
# Pengujian API & aturan bisnis backend (Vitest + Supertest + SQLite :memory:)
cd backend
npm test

# Typecheck & build produksi
cd backend && npm run typecheck && npm run build
cd frontend && npm run typecheck && npm run build
```

---

## 2. Petunjuk Akun Demo (Autentikasi)

Seluruh halaman dashboard dan endpoint `/api/activities` maupun `/api/entities` dilindungi autentikasi JWT. Pada halaman Login tersedia tombol **Isi Otomatis**, atau gunakan salah satu akun fiktif berikut:

| Nama Sales / Koordinator | Email                       | Password      | Role          |
| ------------------------ | --------------------------- | ------------- | ------------- |
| **Andi Pratama**         | `andi.sales@visitflow.test` | `password123` | `SALES`       |
| **Siti Rahma**           | `siti.sales@visitflow.test` | `password123` | `SALES`       |
| **Budi Santoso**         | `budi.koor@visitflow.test`  | `password123` | `COORDINATOR` |

---

## 3. Fitur yang Diimplementasikan

1. **Daftar Rencana Kunjungan & Ringkasan Konsisten (`GET /api/activities`):**
   - Menampilkan nama entitas, jenis entitas (`type`), segmen (`B2G` / `B2B`), wilayah (`region`), tanggal kunjungan (`visitDate`), **nama Sales (`salesName`)**, dan status (`NOT_VISITED` / `VISITED`).
   - Angka ringkasan (`Total`, `VISITED`, `NOT_VISITED`, dan progres %) selalu dihitung dari dataset terfilter yang sama dengan daftar yang tampil.
   - Pencarian berdasarkan nama entitas (_case-insensitive_, di-debounce 250ms di frontend, dieksekusi di SQL backend).
2. **Filter Multi-Kriteria (Backend-Driven):**
   - Kombinasi filter segmen (`B2G`/`B2B`), status (`NOT_VISITED`/`VISITED`), tanggal mulai (`from`) dan tanggal akhir (`to`) secara **inklusif**, serta pencarian nama entitas.
   - Dilengkapi _loading skeleton_, _error state_ + tombol coba lagi, dan _empty state_ + tombol reset filter.
3. **Tambah Rencana Kunjungan (`POST /api/activities`):**
   - Memilih entitas (pencarian dinamis ke `/api/entities`), segmen, tanggal kunjungan, dan **nama Sales**.
   - Validasi input di frontend & backend dengan pesan error per-field yang jelas.
4. **Catat Hasil Kunjungan (`PATCH /api/activities/:id`):**
   - Menandai rencana sebagai `VISITED` atau mengembalikan ke `NOT_VISITED`, sekaligus mengonfirmasi/memperbarui **nama Sales yang melakukan kunjungan**.
5. **API Entitas dengan Fallback Riwayat & Deduplikasi (`GET /api/entities`):**
   - Mengambil entitas utama dari tabel master `entities`.
   - Jika master data tidak memiliki kecocokan, API melakukan **fallback** ke entitas unik dari riwayat `visit_activities` (`source: "HISTORY_FALLBACK"`, dapat dicoba dengan mencari `"Arsip"` atau `"Karya"`).
   - Menghindari duplikat dan membedakan nama serupa dengan jenis entitas (`type`), contoh seed: `Kantor Layanan Melati` (`Instansi` vs `Unit Pelaksana`) dan `Toko Sinar Jaya` (`Perusahaan` vs `Koperasi`).
6. **Keamanan Auth & Anti-Manipulasi URL:**
   - Endpoint tanpa token Bearer yang valid ditolak dengan `401 Unauthorized`.
   - Identitas pengguna selalu diambil dari payload JWT terverifikasi (`req.user`), tidak pernah dari query string URL (mis. `?userId=...` atau `?role=...`).
   - Seluruh query filter, path param `:id`, dan body divalidasi ketat dengan Zod serta memakai SQL _parameterized queries_.

---

## 4. Tech Stack & Alasan Pemilihan

| Lapisan            | Pilihan                                        | Alasan Pemilihan                                                                                                          |
| ------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**       | **React 19 + TypeScript + Vite**               | Cepat dibangun, _type-safety_ selaras dengan skema API.                                                                   |
| **Styling & Ikon** | **Tailwind CSS v4 + Lucide React**             | Utility CSS ringan untuk tata letak responsif dan tipografi/palet kustom tanpa boilerplate CSS berlebih.                  |
| **Backend**        | **Node.js + Express 5 + TypeScript**           | Arsitektur REST API eksplisit (`routes` → `middleware` → `validators` → `services`) yang mudah diaudit.                   |
| **Database Lokal** | **SQLite (`node:sqlite`)**                     | Menyediakan query SQL relasional nyata (`WHERE`, `AND`, index) dalam satu file lokal tanpa instalasi server DB eksternal. |
| **Validasi**       | **Zod**                                        | Validasi deklaratif untuk query params, `:id`, dan request body sekaligus menghasilkan detail error per-field.            |
| **Auth & Hashing** | **JWT (`jsonwebtoken`) + `crypto.scryptSync`** | Stateless auth yang ringan serta hashing password aman memakai modul `crypto` bawaan Node.js.                             |
| **Testing**        | **Vitest + Supertest**                         | Menguji aturan bisnis & HTTP API secara langsung memakai SQLite `:memory:` tanpa mengotori file DB lokal.                 |

---

## 5. Keputusan Teknis & Batasan yang Diketahui

1. **Penyimpanan SQLite Lokal (`node:sqlite`):**
   - Cocok untuk prototype / single-instance lokal. Karena memakai _single-file database_ dengan _single-writer lock_, tidak ditujukan untuk deployment multi-server dengan konkurensi tulis tinggi.
   - Memerlukan **Node.js `>= 22.5.0`** karena `node:sqlite` adalah modul built-in Node modern.
2. **Data Seed Fiktif & Reset:**
   - Seluruh akun, entitas, dan aktivitas kunjungan adalah data fiktif. Data awal di-seed otomatis oleh `backend/src/db/database.ts`.
3. **Konfigurasi Lingkungan (`env.ts`):**
   - Menggunakan `backend/src/config/env.ts` dengan nilai default lokal agar reviewer bisa langsung menjalankan aplikasi tanpa wajib membuat `.env`. Untuk lingkungan non-lokal/produksi, `process.env.JWT_SECRET` wajib diisi.
4. **Visibilitas Data Tim:**
   - Seluruh akun demo yang terautentikasi dapat memantau dan memperbarui kunjungan tim agar skenario kolaborasi sales/koordinator mudah diuji, sementara `salesName` tetap mencatat identitas Sales per kunjungan.

---

## 6. Transparansi Penggunaan AI

Sesuai ketentuan soal, prototype ini dibuat dengan bantuan AI coding assistant (**~67%** penulisan kode & pengujian yang direview, diarahkan bertahap, serta diverifikasi terhadap kebutuhan):

| Modul / File                                                | Fungsi (`func`) yang Menggunakan AI                                                                                                                                        |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backend/src/db/database.ts`                                | `seedIfEmpty`                                                                                                                                                              |
| `backend/src/utils/password.ts`                             | `hashPassword`, `verifyPassword`                                                                                                                                           |
| `backend/src/services/visit.service.ts`                     | `escapeLike`, `mapActivityRow`, `listActivities`, `buildEntityWhere`, `deduplicateEntities`, `listEntities`, `resolveEntityById`, `createActivity`, `updateActivityStatus` |
| `backend/src/validators/schemas.ts`                         | `isValidIsoDate`, skema validasi Zod                                                                                                                                       |
| `backend/tests/api.test.ts`                                 | Suite pengujian Vitest + Supertest (`Visit Flow API & Business Rules`)                                                                                                     |
| `frontend/src/api/client.ts`                                | `fetchActivities`, `fetchEntities`                                                                                                                                         |
| `frontend/src/components/*.tsx` & `pages/DashboardPage.tsx` | `LoginPage`, `DashboardPage`, `SummaryStrip`, `FilterBar`, `ActivityList`, `CreatePlanModal`, `VisitActionModal`                                                           |
