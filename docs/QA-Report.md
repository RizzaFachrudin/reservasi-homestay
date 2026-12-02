# Laporan Quality Assurance (QA) — Sistem Informasi Reservasi Homestay

**Tanggal Uji:** 2 Desember 2026  
**Acuan:** `docs/PRD-Sistem-Reservasi-Homestay.md` (Bagian 14.2 Daftar Uji Penerimaan & 14.3 Definition of Done)  
**Pendekatan QA:** Automated Backend API Integration Tests (Jest + Supertest), Automated Browser E2E Tests Desktop & Mobile (Playwright), serta Static Type & Build Verification.

---

## 1. Ringkasan Konfigurasi QA

| Komponen | Tool / Konfigurasi | Lokasi / File |
| --- | --- | --- |
| Database Uji Terisolasi | MySQL `homestay_test` di container `homestay_db` (`localhost:3306`) | `backend/.env.test.example` |
| Backend Integration Test | Jest + `ts-jest` + Supertest (`maxWorkers: 1`) | `backend/jest.config.ts`, `backend/tsconfig.test.json`, `backend/tests/` |
| Guard Runtime Test | `server.ts` menonaktifkan `app.listen` & cron saat `NODE_ENV=test` | `backend/src/server.ts`, `backend/tests/setup-env.ts` |
| Browser E2E Test | `@playwright/test` (`desktop-chrome` 1280×800 & `mobile-chrome` Pixel 7) | `package.json`, `playwright.config.ts`, `tests/e2e/` |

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
   npm run test:backend     # Backend API Integration Test (Jest + Supertest)
   npm run test:e2e         # Browser E2E Desktop & Mobile (Playwright)
   npm run test:all         # Jalankan backend + E2E berurutan
   npm run test:e2e:report  # Buka laporan HTML Playwright terakhir
   ```

---

## 2. Hasil Eksekusi Terakhir

| Pemeriksaan | Perintah | Hasil | Catatan |
| --- | --- | --- | --- |
| Backend Integration Tests | `cd backend && npm test` | **PASS** (3 suites, 19/19 tests, 10.594s) | Menggunakan database terisolasi `homestay_test`; `midtransClient.Snap` di-mock pada uji pembuatan token Snap, sedangkan webhook SHA-512 & lock DB berjalan nyata. |
| Browser E2E Tests | `npm run test:e2e` | **PASS** (14/14 tests, 31.6s) | 7 skenario pada `desktop-chrome` (1280×800) + 7 skenario pada `mobile-chrome` (Pixel 7); zero console error, zero page error, tanpa horizontal overflow. |
| Backend TypeScript Build | `cd backend && npm run build` | **PASS** (exit code 0) | Kompilasi `tsc` bersih tanpa error. |
| Frontend Build & Typecheck | `cd frontend && npm run build` | **PASS** (exit code 0, 8.91s) | `tsc && vite build` berhasil menghasilkan bundle produksi (`dist/`). |
| Frontend Linter | `cd frontend && npm run lint` | **BELUM TERKONFIGURASI** (exit code 2) | ESLint v9.39.5 memerlukan file konfigurasi flat `eslint.config.js` (belum ada konfigurasi ESLint di folder `frontend/`). |

---

## 3. Matriks Hasil Uji Penerimaan PRD (§14.2)

| SF | Fitur | Skenario Normal | Skenario Gagal / Keamanan | Bukti Pengujian | Status |
| --- | --- | --- | --- | --- | --- |
| **SF-1** | Registrasi Akun Tamu | Registrasi berhasil (`201`), role default `Guest` | Email duplikat ditolak (`409`), format payload tidak valid ditolak (`422`) | `backend/tests/01-auth-public.test.ts` | **LULUS** |
| **SF-2** | Login & Redirect | Tamu & Admin login (`200`), Admin ke `/admin`, Tamu kembali ke `/booking` bila ada `?redirect=` | Password salah ditolak (`401`) & pesan error tampil di UI | `01-auth-public.test.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts` | **LULUS** |
| **SF-3** | Landing Page Publik & About Us | Landing page `/` & `/about` tampil lengkap tanpa login; kamar `Maintenance` disembunyikan | API error ditangani state error UI; verifikasi zero overflow desktop & mobile | `01-auth-public.test.ts`, `tests/e2e/01-public-and-about.spec.ts` | **LULUS** |
| **SF-4** | Pencarian & Ketersediaan | Filter tanggal, jumlah tamu & kamar pada `/rooms` dan `GET /api/rooms/available` | Tanggal lampau / terbalik (`check_out <= check_in`) ditolak (`400`) | `01-auth-public.test.ts`, `tests/e2e/01-public-and-about.spec.ts` | **LULUS** |
| **SF-5** | Katalog & Detail Kamar | Detail lengkap beserta fasilitas, unit, dan kalender ketersediaan | Detail kamar berstatus `Maintenance` ditolak (`404`) | `01-auth-public.test.ts`, `tests/e2e/01-public-and-about.spec.ts` | **LULUS** |
| **SF-6** | Pemesanan & Anti-Bentrok (`BR-07`) | Redirect login lalu kembali ke `/booking/:id` dengan parameter sama; reservasi `Pending` terbentuk | Tanpa token → `401`; 2 request paralel untuk 1 unit tersisa → `201` & `409` | `backend/tests/02-booking-payment-invoice.test.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts` | **LULUS** |
| **SF-7** | Pembayaran, Webhook & Auto-Expire (`BR-08`, `BR-09`) | Snap token dibuat & di-reuse; webhook `settlement` mengubah status → `Confirmed`; cancel/expire melepas unit; cron job membatalkan pesanan >60 menit | Signature webhook tidak valid → `401`; `gross_amount` tidak cocok → `400`; pembatalan milik orang lain → `403` | `backend/tests/02-booking-payment-invoice.test.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts` | **LULUS** |
| **SF-8** | Riwayat & Tiket Digital | Daftar reservasi `/reservations` & detail menampilkan `bookingCode` dan nomor unit setelah lunas | Sebelum lunas `bookingCode` disamarkan (`null`); akses tamu lain ditolak (`403`) | `backend/tests/02-booking-payment-invoice.test.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts` | **LULUS** |
| **SF-9** | Unduh Invoice PDF | Dokumen `%PDF` valid terunduh setelah status `Settlement` | Sebelum bayar (`Pending`) ditolak (`400`) | `backend/tests/02-booking-payment-invoice.test.ts` | **LULUS** |
| **SF-10** | Profil & Logout | `GET /api/auth/me` & `POST /api/auth/logout`; tombol Keluar mengembalikan ke `/` | Tanpa token (`401`) atau token tidak valid (`403`) | `01-auth-public.test.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts` | **LULUS** |
| **SF-11** | Dashboard Admin & RBAC | Statistik okupansi unit real-time & pendapatan tampil di `/admin` | Tamu akses endpoint `/api/admin/*` → `403`; akses URL `/admin` dialihkan | `backend/tests/03-admin-operations.test.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` | **LULUS** |
| **SF-12** | CRUD Kamar, Unit & Soft Delete | Tambah/ubah kamar & unit; soft delete menyembunyikan kamar dari katalog tanpa merusak histori | Hapus kamar dengan reservasi aktif ditolak (`409`) | `backend/tests/03-admin-operations.test.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` | **LULUS** |
| **SF-13** | CRUD Fasilitas | Tambah, ubah, dan hapus fasilitas | Nama kosong (`422`) & duplikat (`409`) ditolak | `backend/tests/03-admin-operations.test.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` | **LULUS** |
| **SF-14** | Galeri Foto Kamar | Upload foto PNG, set foto utama, dan hapus foto | Belum diuji otomatis (validasi file kosong/tipe invalid ditangani controller & Multer) | `backend/tests/03-admin-operations.test.ts` | **LULUS (Positif)** |
| **SF-15** | Monitoring Reservasi Admin | Filter status, daftar reservasi, unit teralokasi, dan detail | Filter/halaman `/admin/reservations` tampil tanpa error console | `backend/tests/03-admin-operations.test.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` | **LULUS** |
| **SF-16** | Check-in & Check-out (`BR-10`, `BR-11`) | Lookup kode booking valid; Check-in (`Confirmed` → `Checked-in`) & Check-out (`Checked-in` → `Completed`) | Kode tidak ditemukan (`404`); belum bayar (`400`); bukan tanggal hari ini (`400`); check-out sebelum check-in (`400`) | `backend/tests/03-admin-operations.test.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` | **LULUS** |
| **SF-17** | Laporan Pendapatan Bulanan (`BR-16`) | Rekap per tipe kamar & transaksi Settlement bulan berjalan; kontrol Cetak & Ekspor CSV tampil | Parameter bulan tidak valid (`month=13`) ditolak (`400`) | `backend/tests/03-admin-operations.test.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` | **LULUS** |

---

## 4. Verifikasi Definition of Done (§14.3) & Catatan Temuan

1. **Keamanan & Akses:** Seluruh rute admin dilindungi JWT + pengecekan role `Admin` (`403` untuk `Guest`); tidak ada file `.env` atau `.env.test` yang di-track git.
2. **Responsivitas:** Pengujian Playwright dijalankan pada viewport Desktop (`1280×800`) dan Mobile (`Pixel 7`) tanpa horizontal overflow maupun error console/runtime.
3. **Catatan Non-Blocker untuk Pemolesan Akhir M9 (Opsional):**
   - `frontend` belum memiliki `eslint.config.js` untuk ESLint v9 sehingga `npm run lint` belum bisa dijalankan sampai config flat ESLint ditambahkan.
   - Alamat, nomor telepon, dan email di `frontend/src/pages/public/About.tsx` dan `frontend/src/layouts/GuestLayout.tsx` masih menggunakan placeholder sesuai kesepakatan sementara sebelum data asli disiapkan.
