# Laporan Quality Assurance (QA) — Sistem Informasi Reservasi Homestay

**Tanggal Uji Terakhir:** 9 Desember 2026  
**Acuan:** `docs/PRD-Sistem-Reservasi-Homestay.md` (Bagian 14.2 Daftar Uji Penerimaan & 14.3 Definition of Done)  
**Pendekatan QA:** Automated Backend API Integration Tests (Jest + Supertest), Automated Browser E2E Tests Desktop & Mobile per Fitur SF-01 s.d. SF-17 (Playwright), serta Static Type & Build Verification.

---

## 1. Ringkasan Konfigurasi QA

| Komponen | Tool / Konfigurasi | Lokasi / File |
| --- | --- | --- |
| Database Uji Terisolasi | MySQL `homestay_test` di container `homestay_db` (`localhost:3306`) | `backend/.env.test.example` |
| Backend Integration Test | Jest + `ts-jest` + Supertest (`maxWorkers: 1`) | `backend/jest.config.ts`, `backend/tsconfig.test.json`, `backend/tests/` |
| Guard Runtime Test | `server.ts` menonaktifkan `app.listen` & cron saat `NODE_ENV=test` | `backend/src/server.ts`, `backend/tests/setup-env.ts` |
| Browser E2E Test | `@playwright/test` (`desktop-chrome` 1280×800 & `mobile-chrome` Pixel 7, **`trace: 'on'`**) | `package.json`, `playwright.config.ts`, `tests/e2e/sf-01` .. `sf-17` |

### Perintah Menjalankan Pengujian

1. Pastikan Docker Compose berjalan (`homestay_db`, `homestay_backend`, `homestay_frontend`):
   ```bash
   docker compose up -d
   ```
2. Sinkronkan skema Prisma ke database uji (bila ada migrasi baru):
   ```bash
   cd backend
   # PowerShell:
   $env:DATABASE_URL="mysql://root:root@localhost:3306/homestay_test"; npx prisma db push --skip-generate
   ```
3. Jalankan pengujian:
   ```bash
   # Dari root repositori:
   npm run test:backend          # Backend API Integration Test (Jest + Supertest)
   npm run test:e2e              # 52 test x 2 viewport = 104 eksekusi Playwright E2E
   npx playwright test --ui      # Buka Playwright UI Mode (dengan rekaman trace setiap langkah)
   npm run test:e2e:headed       # Jalankan E2E dengan jendela browser Chrome live
   npm run test:all              # Jalankan backend + E2E berurutan
   npm run test:e2e:report       # Buka laporan HTML Playwright terakhir
   ```

---

## 2. Hasil Eksekusi Terakhir

| Pemeriksaan | Perintah | Hasil | Catatan |
| --- | --- | --- | --- |
| Backend Integration Tests | `cd backend && npm test` | **PASS** (3 suites, 19/19 tests, 29.355s) | Menggunakan database terisolasi `homestay_test`; `midtransClient.Snap` di-mock pada uji pembuatan token Snap, sedangkan verifikasi SHA-512 webhook, lock DB `FOR UPDATE`, auto-expire job, & PDF invoice berjalan nyata. |
| Browser E2E Tests (SF-01..SF-17) | `npm run test:e2e` | **PASS** (104/104 tests, 4.0m) | **17 file spec (`sf-01` s.d. `sf-17`)**, berisi **52 skenario test unik** (27 Positif + 25 Negatif) × 2 viewport (`desktop-chrome` 1280×800 & `mobile-chrome` Pixel 7) dengan `trace: 'on'`. |
| Backend TypeScript Build | `cd backend && npm run build` | **PASS** (exit code 0) | Kompilasi `tsc` bersih setelah perbaikan bug validasi `createRoomSchema`. |
| Frontend Build & Typecheck | `cd frontend && npm run build` | **PASS** (exit code 0, 8.91s) | `tsc && vite build` menghasilkan bundle produksi (`dist/`). |
| Frontend Linter | `cd frontend && npm run lint` | **BELUM TERKONFIGURASI** (exit code 2) | ESLint v9.39.5 memerlukan file konfigurasi flat `eslint.config.js` (belum ada di folder `frontend/`). |

---

## 3. Matriks Hasil Uji Penerimaan PRD (§14.2)

| SF | Fitur | Skenario Normal (Positif) | Skenario Gagal / Keamanan (Negatif) | File Test Otomatis | Status |
| --- | --- | --- | --- | --- | --- |
| **SF-1** | Registrasi Akun Tamu | Registrasi berhasil (`201` / UI ke `/`), role `Guest` | Email duplikat (`409`), password < 8 karakter / payload invalid (`422`) | `backend/tests/01-auth-public.test.ts`, `tests/e2e/sf-01-register.spec.ts` | **LULUS** |
| **SF-2** | Login & Redirect | Tamu → `/`, Admin → `/admin`, `?redirect=` → kembali ke tujuan | Sandi salah (`401` + alert UI), open redirect `//evil...` diabaikan (`BR-19`) | `01-auth-public.test.ts`, `tests/e2e/sf-02-login.spec.ts` | **LULUS** |
| **SF-3** | Landing Page Publik & About Us | `/` & `/about` tampil tanpa login, Navbar 2 keadaan, responsif | Kamar `Maintenance` tersembunyi; API error tampilkan `"Muat Ulang"` | `01-auth-public.test.ts`, `tests/e2e/sf-03-landing-and-about.spec.ts` | **LULUS** |
| **SF-4** | Pencarian & Ketersediaan | Filter tanggal & kapasitas via `/` dan `/rooms` + reset filter | Tanggal lampau / `check_out <= check_in` ditolak, kapasitas berlebih → kosong | `01-auth-public.test.ts`, `tests/e2e/sf-04-search.spec.ts` | **LULUS** |
| **SF-5** | Katalog & Detail Kamar | Detail lengkap + fasilitas + kalender ketersediaan + navigasi bulan | Detail kamar `Maintenance` ditolak (`404` / `"Kamar Tidak Tersedia"`) | `01-auth-public.test.ts`, `tests/e2e/sf-05-room-detail.spec.ts` | **LULUS** |
| **SF-6** | Pemesanan & Anti-Bentrok (`BR-07`) | Redirect login kembali ke `/booking/:id`, hitung harga otomatis, `Pending` | Tanpa token (`401`), redirect `/booking` tanpa login, paralel 1 unit → `409` | `02-booking-payment-invoice.test.ts`, `tests/e2e/sf-06-booking.spec.ts` | **LULUS** |
| **SF-7** | Pembayaran, Webhook & Auto-Expire | Snap token & reuse, webhook `settlement` → `Confirmed`, batal manual, webhook `expire`, cron > 60 menit | Signature invalid (`401`), `gross_amount` salah (`400`), akses/batal milik orang lain (`403`) | `02-booking-payment-invoice.test.ts`, `tests/e2e/sf-07-payment.spec.ts` | **LULUS** |
| **SF-8** | Riwayat & Tiket Digital | Riwayat `/reservations` + filter tab, tiket `/reservations/:id` tampil setelah `Settlement` | `bookingCode` disamarkan saat `Pending`, user kosong melihat empty state, akses milik orang lain (`403`) | `02-booking-payment-invoice.test.ts`, `tests/e2e/sf-08-reservations-ticket.spec.ts` | **LULUS** |
| **SF-9** | Unduh Invoice PDF | Unduh `.pdf` valid (`%PDF`) dari API & tombol UI setelah `Settlement` | Sebelum lunas tombol disembunyikan & API menolak (`400`) | `02-booking-payment-invoice.test.ts`, `tests/e2e/sf-09-invoice.spec.ts` | **LULUS** |
| **SF-10** | Profil & Logout | `/api/auth/me`, `/api/auth/logout`, tombol `"Keluar"` hapus sesi | Token kosong (`401`), token rusak/kadaluwarsa (`403` + redirect ke `/login`) | `01-auth-public.test.ts`, `tests/e2e/sf-10-logout.spec.ts` | **LULUS** |
| **SF-11** | Dashboard Admin & RBAC | Statistik okupansi & pendapatan tampil di `/admin` | `Guest` akses API admin (`403`) & `/admin` dialihkan; anonim ke `/login` | `03-admin-operations.test.ts`, `tests/e2e/sf-11-admin-dashboard-rbac.spec.ts` | **LULUS** |
| **SF-12** | CRUD Kamar, Unit & Soft Delete | Tambah/ubah kamar, kelola unit, filter status, & soft delete via UI/API | Hapus kamar dengan reservasi aktif ditolak (`409` + pesan error di modal) | `03-admin-operations.test.ts`, `tests/e2e/sf-12-admin-rooms.spec.ts` | **LULUS** |
| **SF-13** | CRUD Fasilitas | Tambah, ubah, dan hapus fasilitas via UI & API | Nama kosong (`422`) & nama duplikat (`409` / `"sudah ada"`) ditolak | `03-admin-operations.test.ts`, `tests/e2e/sf-13-admin-facilities.spec.ts` | **LULUS** |
| **SF-14** | Galeri Foto Kamar | Multi-upload PNG, set foto utama, dan hapus foto via UI & API | Upload kosong (`400`) & file bukan gambar (`text/plain`) ditolak server | `03-admin-operations.test.ts`, `tests/e2e/sf-14-admin-gallery.spec.ts` | **LULUS** |
| **SF-15** | Monitoring Reservasi Admin | Cari kode booking, filter status, dan buka modal detail di `/admin/reservations` | Pencarian tidak cocok menampilkan pesan `"Tidak ada data reservasi yang ditemukan"` | `03-admin-operations.test.ts`, `tests/e2e/sf-15-admin-reservations.spec.ts` | **LULUS** |
| **SF-16** | Check-in & Check-out (`BR-10`, `BR-11`) | Lookup kode valid, Check-in (`Checked-in`) & Check-out (`Completed`) via UI/API | Kode salah (`404`), belum lunas (`400`), tanggal belum sesuai (`400`), check-out sebelum check-in (`400`) | `03-admin-operations.test.ts`, `tests/e2e/sf-16-admin-checkin.spec.ts` | **LULUS** |
| **SF-17** | Laporan Pendapatan Bulanan | Rekap pendapatan `Settlement` bulan berjalan & unduh CSV di `/admin/reports` | Bulan tanpa data menampilkan empty state & tombol ekspor nonaktif; `month=13` (`400`) | `03-admin-operations.test.ts`, `tests/e2e/sf-17-admin-reports.spec.ts` | **LULUS** |

---

## 4. Temuan Bug & Perbaikan Saat Pengujian M9

1. **Bug Validasi `description` Saat Admin Tambah Kamar (`SF-12` — SUDAH DIPERBAIKI):**
   - **Temuan:** Saat pengujian Playwright UI `sf-12-admin-rooms.spec.ts` mengisi form *Tambah Kamar Baru* tanpa mengisi field opsional *Deskripsi*, frontend (`frontend/src/pages/admin/Rooms.tsx`) mengirim `description: null`, sementara schema validasi backend (`createRoomSchema` di `backend/src/controllers/room.controller.ts`) hanya mengizinkan `z.string().optional()` tanpa `.nullable()`, sehingga API menolak dengan `422 Validasi gagal`.
   - **Perbaikan:** Menambahkan `.nullable()` pada `createRoomSchema.description` di `backend/src/controllers/room.controller.ts` (menyamakan dengan `updateRoomSchema`) dan memverifikasi ulang kompilasi `tsc`, Jest, serta Playwright `sf-12` (lulus di desktop & mobile).
2. **Catatan Non-Blocker:**
   - `frontend` belum memiliki `eslint.config.js` untuk ESLint v9 sehingga `npm run lint` belum berjalan sampai config flat ESLint ditambahkan.
   - Alamat, telepon, dan email di `About.tsx` dan `GuestLayout.tsx` masih menggunakan placeholder sesuai kesepakatan sementara.
