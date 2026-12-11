# Laporan Pengujian Otomatis (Automation Testing) — Cypress.js

**Aplikasi:** Sistem Informasi Reservasi Homestay (*Homestay Kita*)  
**Arsitektur:** React JS (Front End) & Express JS + Prisma ORM + MySQL 8.0 (Back End)  
**Tool Automation Testing:** Cypress.js v16.5.1 (Chrome 158)  
**Tanggal Eksekusi Terakhir:** 12 Desember 2026  

---

## 1. Tujuan & Ruang Lingkup Pengujian

Pengujian otomatis menggunakan **Cypress.js** dilakukan untuk memverifikasi kelayakan seluruh fitur fungsional (**SF-1 s.d. SF-17**), keamanan akses (*Role-Based Access Control*), integritas data transaksi, dan keandalan antarmuka sebelum sistem diserahkan:

1. **Pengujian Back End API (`cypress/e2e/api/`):** Menguji endpoint REST Express JS menggunakan `cy.request()` dan `fetch()`, mencakup HTTP method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), HTTP status code (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`), struktur response JSON, transaksi penguncian baris anti-bentrok (`BR-07`), verifikasi signature webhook SHA-512 (`BR-09`), dan unduh dokumen PDF.
2. **Pengujian Front End UI (`cypress/e2e/ui/`):** Menguji tampilan responsif (desktop `1280×800` & mobile `390×844`), interaksi pengguna, validasi formulir, navigasi halaman, alur *login gate redirect* (`BR-19`), modal konfirmasi, unggah foto galeri, ekspor CSV, dan unduh Invoice PDF.
3. **Jenis Skenario:** Setiap modul mencakup **Positive Testing** (alur normal) dan **Negative Testing** (penanganan error, validasi input, batas akses).

---

## 2. Lingkungan Pengujian (Test Environment)

| Komponen | Spesifikasi |
| --- | --- |
| **Front End URL** | `http://localhost:5173` (React 18 + Vite + TypeScript + Tailwind CSS) |
| **Back End API URL** | `http://localhost:5000/api` (Express.js + TypeScript + Prisma) |
| **Database** | MySQL 8.0 (`homestay` di container `homestay_db`, port `3306`) |
| **Test Runner** | Cypress.js `16.5.1` dengan browser Chrome `158` |
| **Konfigurasi & Helper** | `cypress.config.js`, `cypress/support/commands.js`, `cypress/support/e2e.js` |
| **Isolasi & Cleanup Data** | Setiap test memakai data berawalan `cy-` / `CY` dan dibersihkan otomatis via `cy.task()` (`PrismaClient`) setelah eksekusi agar database utama tetap bersih |

### Perintah Menjalankan Pengujian Cypress.js

```bash
# 1. Pastikan container Docker berjalan
docker compose up -d

# 2. Jalankan seluruh suite (Back End API + Front End UI) secara headless di Chrome
npm run cy:run

# 3. Jalankan pengujian Back End API saja
npm run test:api

# 4. Jalankan pengujian Front End UI saja (SF-01 s.d. SF-17)
npm run test:ui

# 5. Buka Cypress Test Runner UI interaktif (untuk eksekusi visual & pengambilan screenshot)
npm run cy:open
```

---

## 3. Rekapitulasi Hasil Pengujian per File Spec (`npm run cy:run`)

Total eksekusi pada run terakhir (`cypress run --browser chrome`):
- **Jumlah File Spec:** **20 file** (`3` Back End API + `17` Front End UI)
- **Jumlah Pengujian (`it`):** **72 pengujian**
- **Pengujian Berhasil (`Passing`):** **72**
- **Pengujian Gagal (`Failing`):** **0**
- **Persentase Keberhasilan (*Pass Rate*):** **100%**
- **Total Durasi Pengujian:** **01:30 (90 detik)**

### A. Pengujian Back End API (`cypress/e2e/api/`)

| No | File Spec | Cakupan Fitur | Total Test | Berhasil | Gagal | Pass Rate | Durasi |
| :---: | --- | --- | :---: | :---: | :---: | :---: | :---: |
| 1 | `api/api-01-auth-and-public.cy.js` | SF-1, SF-2, SF-3, SF-4, SF-5, SF-10 (Auth, Katalog, Pencarian, Detail) | 12 | 12 | 0 | 100% | 00:01 |
| 2 | `api/api-02-booking-payment-invoice.cy.js` | SF-6, SF-7, SF-8, SF-9 (Booking, Lock 409, Webhook, Cancel, PDF) | 4 | 4 | 0 | 100% | 00:02 |
| 3 | `api/api-03-admin-operations.cy.js` | SF-11 s.d. SF-17 (RBAC, CRUD, Galeri, Check-in/out, Laporan) | 4 | 4 | 0 | 100% | 00:02 |
| | **Subtotal Back End API** | **3 Spec** | **20** | **20** | **0** | **100%** | **00:05** |

### B. Pengujian Front End UI (`cypress/e2e/ui/`)

| No | File Spec | Fitur | Total Test | Positif | Negatif | Berhasil | Gagal | Pass Rate | Durasi |
| :---: | --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `ui/sf-01-register.cy.js` | SF-1: Registrasi Akun Tamu | 3 | 1 | 2 | 3 | 0 | 100% | 00:03 |
| 2 | `ui/sf-02-login.cy.js` | SF-2: Login & Redirect | 5 | 3 | 2 | 5 | 0 | 100% | 00:04 |
| 3 | `ui/sf-03-landing-and-about.cy.js` | SF-3: Landing Page & About Us | 4 | 3 | 1 | 4 | 0 | 100% | 00:02 |
| 4 | `ui/sf-04-search.cy.js` | SF-4: Pencarian & Ketersediaan | 4 | 2 | 2 | 4 | 0 | 100% | 00:03 |
| 5 | `ui/sf-05-room-detail.cy.js` | SF-5: Katalog, Detail & Kalender | 3 | 2 | 1 | 3 | 0 | 100% | 00:02 |
| 6 | `ui/sf-06-booking.cy.js` | SF-6: Pemesanan & Anti-Bentrok | 4 | 2 | 2 | 4 | 0 | 100% | 00:06 |
| 7 | `ui/sf-07-payment.cy.js` | SF-7: Pembayaran & Pembatalan | 3 | 2 | 1 | 3 | 0 | 100% | 00:07 |
| 8 | `ui/sf-08-reservations-ticket.cy.js` | SF-8: Riwayat & Tiket Digital | 4 | 2 | 2 | 4 | 0 | 100% | 00:08 |
| 9 | `ui/sf-09-invoice.cy.js` | SF-9: Unduh Invoice PDF | 2 | 1 | 1 | 2 | 0 | 100% | 00:05 |
| 10 | `ui/sf-10-logout.cy.js` | SF-10: Sesi Profil & Logout | 2 | 1 | 1 | 2 | 0 | 100% | 00:02 |
| 11 | `ui/sf-11-admin-dashboard-rbac.cy.js` | SF-11: Dashboard Admin & RBAC | 3 | 1 | 2 | 3 | 0 | 100% | 00:02 |
| 12 | `ui/sf-12-admin-rooms.cy.js` | SF-12: CRUD Kamar & Unit | 3 | 2 | 1 | 3 | 0 | 100% | 00:07 |
| 13 | `ui/sf-13-admin-facilities.cy.js` | SF-13: CRUD Fasilitas | 2 | 1 | 1 | 2 | 0 | 100% | 00:04 |
| 14 | `ui/sf-14-admin-gallery.cy.js` | SF-14: Galeri Foto Kamar | 2 | 1 | 1 | 2 | 0 | 100% | 00:04 |
| 15 | `ui/sf-15-admin-reservations.cy.js` | SF-15: Monitoring Reservasi | 2 | 1 | 1 | 2 | 0 | 100% | 00:04 |
| 16 | `ui/sf-16-admin-checkin.cy.js` | SF-16: Check-in & Check-out | 4 | 1 | 3 | 4 | 0 | 100% | 00:08 |
| 17 | `ui/sf-17-admin-reports.cy.js` | SF-17: Laporan Bulanan & CSV | 2 | 1 | 1 | 2 | 0 | 100% | 00:04 |
| | **Subtotal Front End UI** | **17 Spec** | **52** | **27** | **25** | **52** | **0** | **100%** | **01:25** |

---

## 4. Matriks Keterlacakan Fitur PRD (§14.2)

Seluruh 17 fitur sistem (**SF-1 s.d. SF-17**) beserta alur positif dan negatifnya telah terverifikasi **LULUS** menggunakan **Cypress.js** (lihat rincian langkah pengetesan dan source code pada [QA-Test-Cases.md](file:///C:/homestay/docs/QA-Test-Cases.md)).

---

## 5. Kesimpulan

Pengujian otomatis Front End (React JS) dan Back End (Express JS) menggunakan **Cypress.js** berjalan sukses dengan hasil **72 dari 72 pengujian lulus (100% pass rate)** dalam total waktu **1 menit 30 detik**, dan data utama di database `homestay` tetap terjaga bersih setelah pengujian selesai.
