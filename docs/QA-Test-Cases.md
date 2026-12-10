# Dokumen Skenario & Langkah-Langkah Pengujian (Test Cases QA)

**Project:** Sistem Informasi Reservasi Homestay (*Homestay Kita*)  
**Tanggal Pembaruan:** 9 Desember 2026  
**Cakupan Automated Testing:**
- **Playwright E2E UI Tests (`tests/e2e/sf-01` .. `sf-17`):** **17 file spec** (per fitur SF-1 s.d. SF-17), berisi **52 blok `test()` unik** (**27 Positif + 25 Negatif**) yang dijalankan pada **2 viewport** (`desktop-chrome` 1280×800 & `mobile-chrome` Pixel 7) = **104 eksekusi E2E (`104/104 PASS`)**, lengkap dengan rekaman `trace: 'on'`.
- **Backend API Integration Tests (`backend/tests/`):** **3 file suite** (`01-auth-public.test.ts`, `02-booking-payment-invoice.test.ts`, `03-admin-operations.test.ts`), berisi **19 blok `it()`** (`19/19 PASS`) pada database terisolasi `homestay_test`.

---

## 1. Ringkasan Jumlah Skenario Positif & Negatif per Fitur

| Kode | Nama Fitur | Playwright E2E (`test()`) | Backend Jest (`it()` / sub-kasus) | Skenario Positif (UI + API) | Skenario Negatif (UI + API) | Total Skenario | File Test Utama |
| --- | --- | :---: | :---: | :---: | :---: | :---: | --- |
| **SF-1** | Registrasi Akun Tamu | 1 P, 2 N | 1 P, 2 N | 1 | 2 | 3 | `sf-01-register.spec.ts`, `01-auth-public.test.ts` |
| **SF-2** | Login (Tamu & Admin) + Redirect | 3 P, 2 N | 2 P, 1 N | 3 | 2 | 5 | `sf-02-login.spec.ts`, `01-auth-public.test.ts` |
| **SF-3** | Landing Page Publik, Navbar & About Us | 3 P, 1 N | 2 P, 1 N | 4 | 2 | 6 | `sf-03-landing-and-about.spec.ts`, `01-auth-public.test.ts` |
| **SF-4** | Pencarian & Ketersediaan Kamar | 2 P, 2 N | 1 P, 2 N | 2 | 3 | 5 | `sf-04-search.spec.ts`, `01-auth-public.test.ts` |
| **SF-5** | Katalog, Detail Kamar & Kalender | 2 P, 1 N | 1 P, 1 N | 2 | 1 | 3 | `sf-05-room-detail.spec.ts`, `01-auth-public.test.ts` |
| **SF-6** | Pemesanan, Login Gate & Anti-Bentrok | 2 P, 2 N | 1 P, 2 N | 2 | 3 | 5 | `sf-06-booking.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **SF-7** | Pembayaran, Webhook, Batal & Auto-Expire | 2 P, 1 N | 4 P, 3 N | 6 | 3 | 9 | `sf-07-payment.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **SF-8** | Riwayat Reservasi & Tiket Check-in | 2 P, 2 N | 1 P, 2 N | 2 | 3 | 5 | `sf-08-reservations-ticket.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **SF-9** | Unduh Invoice PDF | 1 P, 1 N | 1 P, 1 N | 1 | 1 | 2 | `sf-09-invoice.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **SF-10** | Profil (`/me`), Sesi & Logout | 1 P, 1 N | 2 P, 2 N | 3 | 2 | 5 | `sf-10-logout.spec.ts`, `01-auth-public.test.ts` |
| **SF-11** | Dashboard Admin & RBAC | 1 P, 2 N | 1 P, 1 N | 2 | 2 | 4 | `sf-11-admin-dashboard-rbac.spec.ts`, `03-admin-operations.test.ts` |
| **SF-12** | CRUD Kamar, Unit & Soft Delete | 2 P, 1 N | 3 P, 1 N | 4 | 1 | 5 | `sf-12-admin-rooms.spec.ts`, `03-admin-operations.test.ts` |
| **SF-13** | CRUD Fasilitas | 1 P, 1 N | 3 P, 2 N | 4 | 2 | 6 | `sf-13-admin-facilities.spec.ts`, `03-admin-operations.test.ts` |
| **SF-14** | Galeri Foto Kamar | 1 P, 1 N | 3 P, 0 N | 3 | 1 | 4 | `sf-14-admin-gallery.spec.ts`, `03-admin-operations.test.ts` |
| **SF-15** | Monitoring Reservasi Admin | 1 P, 1 N | 1 P, 0 N | 2 | 1 | 3 | `sf-15-admin-reservations.spec.ts`, `03-admin-operations.test.ts` |
| **SF-16** | Check-in & Check-out Tamu | 1 P, 3 N | 3 P, 4 N | 3 | 4 | 7 | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **SF-17** | Laporan Pendapatan Bulanan | 1 P, 1 N | 1 P, 1 N | 2 | 2 | 4 | `sf-17-admin-reports.spec.ts`, `03-admin-operations.test.ts` |
| **TOTAL** | **Seluruh Fitur (SF-1 s.d. SF-17)** | **27 P, 25 N (52 × 2 = 104 run)** | **19 blok `it` PASS** | **46** | **35** | **81** | **100% Lulus (`PASS`)** |

---

## 2. Rincian Skenario & Langkah-Langkah Pengetesan per Fitur

### SF-1: Registrasi Akun Tamu (1 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF01-P01** | Positif | Registrasi akun tamu baru berhasil | 1. Buka `/register`.<br>2. Isi input `#name`, `#email`, `#password` (≥ 8 karakter), dan `#phone`.<br>3. Klik tombol `Daftar`. | `e2e-reg-*@example.com`, `password123`, `081234567899` | Akun tersimpan dengan role `Guest` (`201`), pengguna diarahkan ke `/`. | `sf-01-register.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF01-N01** | Negatif | Registrasi dengan email duplikat ditolak | 1. Buka `/register`.<br>2. Isi email yang sudah terdaftar (`guest@example.com`).<br>3. Klik tombol `Daftar`. | `email: "guest@example.com"` | Pesan `"Email sudah terdaftar"` tampil (API `409`). | `sf-01-register.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF01-N02** | Negatif | Registrasi dengan input tidak valid ditolak | 1. Buka `/register`.<br>2. Isi `#password` kurang dari 8 karakter (`12345`) atau kirim payload invalid ke API.<br>3. Klik tombol `Daftar`. | `password: "12345"` | Pesan `"Password minimal 8 karakter"` tampil di UI (API `422`). | `sf-01-register.spec.ts`, `01-auth-public.test.ts` |

---

### SF-2: Login (Tamu & Admin) dan Redirect (3 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF02-P01** | Positif | Login akun Tamu valid | 1. Buka `/login`.<br>2. Masukkan `#email` dan `#password` Tamu.<br>3. Klik tombol `Login`. | `guest@example.com` / `guest123` | Login berhasil (`200`), browser diarahkan ke `/`. | `sf-02-login.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF02-P02** | Positif | Login akun Admin valid | 1. Buka `/login`.<br>2. Masukkan `#email` dan `#password` Admin.<br>3. Klik tombol `Login`. | `admin@homestay.com` / `admin123` | Login berhasil (`200`), browser diarahkan ke `/admin`. | `sf-02-login.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF02-P03** | Positif | Login dengan parameter `redirect` kembali ke halaman tujuan | 1. Buka `/login?redirect=%2Frooms` (atau `%2Fbooking%2F...`).<br>2. Masukkan kredensial Tamu lalu klik `Login`. | `guest@example.com` / `guest123` | Setelah login, browser otomatis diarahkan ke URL target pada `redirect`. | `sf-02-login.spec.ts` |
| **TC-SF02-N01** | Negatif | Login dengan password salah ditolak | 1. Buka `/login`.<br>2. Masukkan email benar dan password salah.<br>3. Klik `Login`. | `guest@example.com` / `password-salah-123` | Pesan `"Email atau password salah"` tampil di UI (API `401`). | `sf-02-login.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF02-N02** | Negatif | Open redirect eksternal diabaikan (`BR-19`) | 1. Buka `/login?redirect=//evil.example.com`.<br>2. Login sebagai Tamu. | `redirect=//evil.example.com` | Browser mengabaikan URL eksternal dan mengarahkan ke `/` yang aman. | `sf-02-login.spec.ts` |

---

### SF-3: Landing Page Publik, Navbar & About Us (4 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF03-P01** | Positif | Health check & endpoint publik tanpa login | 1. Kirim `GET /health`, `GET /api/rooms?featured=true`, dan `GET /api/facilities` tanpa token. | - | Semua mengembalikan status `200 OK`. | `01-auth-public.test.ts` |
| **TC-SF03-P02** | Positif | Landing page `/` tampil lengkap tanpa login & responsif | 1. Buka `/` pada viewport desktop (1280×800) dan mobile (Pixel 7).<br>2. Periksa hero, bagian `"Kamar Unggulan"`, console error, dan lebar dokumen. | - | Tampil utuh tanpa pesan gagal muat, zero console/page error, zero horizontal overflow. | `sf-03-landing-and-about.spec.ts` |
| **TC-SF03-P03** | Positif | Navigasi ke `/about` (Tentang Kami) via Navbar | 1. Dari `/`, buka menu mobile (jika mobile) lalu klik `"Tentang Kami"`. | - | Masuk ke `/about`, info jam check-in (`13:00 WIB`) & check-out (`11:00 – 12:00 WIB`) tampil. | `sf-03-landing-and-about.spec.ts` |
| **TC-SF03-P04** | Positif | Navbar 2 keadaan menyesuaikan status login | 1. Cek tombol `"Masuk"` saat belum login.<br>2. Login sebagai Tamu lalu periksa tombol `"Keluar"` di Navbar. | `guest@example.com` | Navbar berubah menampilkan menu pengguna login dan tombol `"Keluar"`. | `sf-03-landing-and-about.spec.ts` |
| **TC-SF03-N01** | Negatif | Kamar berstatus `Maintenance` disembunyikan dari publik | 1. Panggil `GET /api/rooms?featured=true`.<br>2. Verifikasi daftar ID kamar. | Kamar `Maintenance` | Kamar `Maintenance` tidak muncul di respons publik. | `01-auth-public.test.ts` |
| **TC-SF03-N02** | Negatif | Pesan gagal muat & tombol `Muat Ulang` tampil saat API gagal | 1. Simulasikan kegagalan jaringan pada `/api/rooms*` lalu buka `/`.<br>2. Pulihkan jaringan dan klik `"Muat Ulang"`. | Network abort mock | Tampil `"Gagal memuat data kamar dan fasilitas. Silakan coba lagi."`; setelah klik `"Muat Ulang"` data pulih. | `sf-03-landing-and-about.spec.ts` |

---

### SF-4: Pencarian & Ketersediaan Kamar (2 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF04-P01** | Positif | Cari kamar dari form landing page tanpa login | 1. Buka `/`.<br>2. Isi tanggal Check-in (H+10) & Check-out (H+12).<br>3. Klik `"Cari"`. | H+10 s.d. H+12 | Navigasi ke `/rooms?check_in=...`, heading `"Kamar yang Tersedia"` & daftar kamar tampil. | `sf-04-search.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF04-P02** | Positif | Pencarian ulang & tombol `Reset` di halaman `/rooms` | 1. Buka `/rooms`, isi tanggal baru, klik `"Cek Ketersediaan"`.<br>2. Klik `"Reset"`. | H+15 s.d. H+17 | Daftar kamar terfilter sesuai tanggal, lalu setelah `"Reset"` URL kembali ke `/rooms`. | `sf-04-search.spec.ts` |
| **TC-SF04-N01** | Negatif | Pencarian dengan tanggal check-in di masa lampau ditolak | 1. Kirim `GET /api/rooms/available` dengan `check_in` 5 hari lalu. | `check_in = H-5` | Status `400 Bad Request`. | `01-auth-public.test.ts` |
| **TC-SF04-N02** | Negatif | Pencarian dengan `check_out <= check_in` ditolak | 1. Buka `/rooms?check_in=<H+8>&check_out=<H+6>&guests=1&rooms=1` (atau via API). | `check_in = H+8`, `check_out = H+6` | Pesan `"Tanggal check-out harus setelah tanggal check-in"` tampil (API `400`). | `sf-04-search.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF04-N03** | Negatif | Kapasitas tamu melebihi semua kamar tampilkan kosong | 1. Buka `/rooms?check_in=...&check_out=...&guests=10&rooms=1`. | `guests=10`, `rooms=1` | Heading `"Kamar Tidak Tersedia"` tampil di UI. | `sf-04-search.spec.ts` |

---

### SF-5: Katalog, Detail Kamar & Kalender Ketersediaan (2 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF05-P01** | Positif | Membuka detail kamar menampilkan harga, fasilitas & tombol pesan | 1. Buka `/rooms`, klik kartu kamar pertama.<br>2. Periksa `/rooms/:id` (dan API `/api/rooms/:id`). | Kamar `Available` | Harga `/ malam`, fasilitas, unit, dan tombol `"Pesan Kamar (Login Diperlukan)"` tampil. | `sf-05-room-detail.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF05-P02** | Positif | Navigasi bulan kalender ketersediaan | 1. Di halaman `/rooms/:id`, klik tombol `"Bulan berikutnya"` pada kalender (dan cek API `/availability?month=`). | Bulan berjalan / berikutnya | Kalender memperbarui tampilan ketersediaan tanpa error. | `sf-05-room-detail.spec.ts`, `01-auth-public.test.ts` |
| **TC-SF05-N01** | Negatif | Akses detail kamar `Maintenance` ditolak | 1. Buat kamar sementara berstatus `Maintenance`.<br>2. Buka `/rooms/:id` (dan `GET /api/rooms/:id`). | Kamar `Maintenance` | UI menampilkan `"Kamar Tidak Tersedia"`, API mengembalikan `404`. | `sf-05-room-detail.spec.ts`, `01-auth-public.test.ts` |

---

### SF-6: Pemesanan Kamar, Login Gate & Anti-Bentrok (`BR-07`, `BR-19`) (2 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF06-P01** | Positif | Alur lengkap Login Gate → konfirmasi booking → halaman bayar | 1. Di `/rooms/:id` isi tanggal (H+40..H+42), klik `"Pesan Kamar (Login Diperlukan)"`.<br>2. Login sebagai Tamu di `/login?redirect=...`.<br>3. Di `/booking/:id`, klik `"Konfirmasi & Lanjutkan Pembayaran"`. | `guest@example.com`, H+40..H+42 | Diarahkan kembali ke `/booking/:id` dengan tanggal sama, reservasi `Pending` terbuat, lanjut ke `/payment/:id`. | `sf-06-booking.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF06-P02** | Positif | Halaman `/booking` menghitung otomatis malam & total harga | 1. Login sebagai Tamu.<br>2. Buka `/booking/1?check_in=<H+43>&check_out=<H+46>&guests=1&rooms=1`. | Durasi 3 malam | Tampil `"3 Malam"` dan nominal `"Total Pembayaran"` terhitung otomatis. | `sf-06-booking.spec.ts` |
| **TC-SF06-N01** | Negatif | Akses `/booking/:id` atau `POST /api/reservations` tanpa login ditolak | 1. Tanpa login, akses `/booking/1` di browser atau kirim `POST /api/reservations` tanpa token. | - | Browser diarahkan ke `/login`; API mengembalikan `401`. | `sf-06-booking.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF06-N02** | Negatif | Memesan kamar saat unit sudah penuh di tanggal sama ditolak (`409`) | 1. Buat reservasi untuk kamar 1 unit di tanggal H+48..H+50.<br>2. Buka `/booking/:id` untuk kamar & tanggal sama lalu klik konfirmasi. | Kamar 1 unit penuh | UI menampilkan `"Kamar Tidak Lagi Tersedia"` (server menolak `409`). | `sf-06-booking.spec.ts` |
| **TC-SF06-N03** | Negatif | Uji konkurensi: 2 request paralel untuk 1 unit tersisa (`BR-07`) | 1. Kirim 2 request `POST /api/reservations` secara bersamaan (`Promise.all`) untuk kamar 1 unit pada tanggal sama. | `suiteId` (1 unit), H+15..H+17 | Tepat 1 request berhasil (`201`) dan 1 request gagal (`409`). | `02-booking-payment-invoice.test.ts` |

---

### SF-7: Pembayaran, Webhook, Pembatalan & Auto-Expire (`BR-08`, `BR-09`) (6 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF07-P01** | Positif | Pembuatan & reuse Snap token Midtrans (`POST /pay`) | 1. Panggil `POST /api/reservations/:id/pay` dua kali pada reservasi `Pending`. | Reservasi `Pending` | Panggilan ke-1 `reused: false`, panggilan ke-2 `reused: true` dengan token sama. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P02** | Positif | Webhook `settlement` valid mengubah UI `/payment/:id` menjadi Lunas | 1. Buat reservasi `Pending`, buka `/payment/:id`.<br>2. Kirim webhook `settlement` bersignature SHA-512 valid, lalu muat ulang halaman. | `transaction_status: "settlement"` | UI menampilkan `"Tagihan Lunas (Settlement)"`, `bookingCode`, dan tombol `"Unduh Invoice PDF"`. | `sf-07-payment.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P03** | Positif | Pembatalan manual via modal UI `/payment/:id` | 1. Buka `/payment/:id` berstatus `Pending`.<br>2. Klik `"Batalkan Pesanan Ini"` → `"Ya, Batalkan Pesanan"`. | Reservasi `Pending` | Status berubah `Cancelled` dan tombol `"Pesan Ulang Kamar Ini"` tampil. | `sf-07-payment.spec.ts` |
| **TC-SF07-P04** | Positif | Pembatalan manual API melepas unit kamar untuk tamu lain | 1. Batalkan pesanan Suite via `POST /cancel`, lalu pesan ulang tanggal sama dengan akun lain. | `suiteId` | Pembatalan `200`, pemesanan baru langsung berhasil (`201`). | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P05** | Positif | Webhook `expire` membatalkan reservasi & melepas unit | 1. Kirim webhook valid dengan `transaction_status: "expire"`. | `transaction_status: "expire"` | Status reservasi → `Cancelled`, payment → `Expire`, unit kembali bebas. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P06** | Positif | Cron job auto-expire membatalkan pesanan > 60 menit (`BR-08`) | 1. Mundurkan `createdAt` pesanan `Pending` 90 menit ke belakang.<br>2. Jalankan `expireOverdueReservations()`. | `createdAt = now - 90m` | Reservasi berubah menjadi `Cancelled` dan payment `Expire`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-N01** | Negatif | Webhook dengan signature tidak valid ditolak (`BR-09`) | 1. Kirim `POST /api/payments/webhook` dengan `signature_key: "invalid-signature"`. | Signature salah | Status `401 Unauthorized`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-N02** | Negatif | Webhook dengan `gross_amount` tidak cocok ditolak | 1. Kirim webhook dengan nominal `100000.00` untuk tagihan `700000.00`. | `gross_amount: "100000.00"` | Status `400 Bad Request` (`AMOUNT_MISMATCH`). | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-N03** | Negatif | Tamu lain dilarang mengakses `/payment/:id` atau `/cancel` milik orang lain | 1. Login sebagai Guest 2.<br>2. Buka `/payment/:id` (atau `POST /cancel`) milik Guest 1. | Akun berbeda | UI menampilkan pesan tidak ditemukan/tidak punya akses (API `403`). | `sf-07-payment.spec.ts`, `02-booking-payment-invoice.test.ts` |

---

### SF-8: Riwayat Reservasi & Tiket Check-in Digital (2 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF08-P01** | Positif | Riwayat `/reservations` + filter tab & tiket digital aktif setelah Settlement | 1. Login Tamu yang memiliki reservasi `Settlement`.<br>2. Buka `/reservations`, klik tab `"Terkonfirmasi / Check-in"`.<br>3. Buka `/reservations/:id`. | Reservasi `Confirmed` | `bookingCode` tampil di riwayat dan detail tiket digital `/reservations/:id`. | `sf-08-reservations-ticket.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF08-P02** | Positif | Kode booking disembunyikan sebelum pembayaran lunas | 1. Buat reservasi baru (`Pending`).<br>2. Buka `/reservations` (dan cek response API). | Reservasi `Pending` | UI menampilkan `"Kode Check-in Terbit Setelah Bayar"` (`bookingCode: null` di API). | `sf-08-reservations-ticket.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF08-N01** | Negatif | Tamu tanpa reservasi melihat pesan kosong di `/reservations` | 1. Daftar akun baru tanpa pesanan.<br>2. Buka `/reservations`. | Akun baru kosong | UI menampilkan `"Belum Ada Riwayat Reservasi"`. | `sf-08-reservations-ticket.spec.ts` |
| **TC-SF08-N02** | Negatif | Tamu lain dilarang membuka detail tiket milik pengguna lain (`BR-15`) | 1. Login sebagai Guest 2.<br>2. Buka `/reservations/:id` milik Guest 1. | Akun berbeda | UI menampilkan `"Reservasi Tidak Ditemukan"` / pesan akses (API `403`). | `sf-08-reservations-ticket.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF08-N03** | Negatif | Tamu tanpa login dilarang membuka `/reservations` | 1. Akses `/reservations` tanpa sesi login. | - | Browser mengarahkan ke `/login`. | `ProtectedRoute.tsx` (`sf-10-logout.spec.ts`) |

---

### SF-9: Unduh Invoice PDF (1 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF09-P01** | Positif | Mengunduh Invoice PDF setelah pembayaran `Settlement` | 1. Login pemilik reservasi lunas, buka `/reservations/:id`.<br>2. Klik `"Unduh Invoice PDF"`. | Reservasi `Settlement` | Event download browser menghasilkan file `.pdf` (API header `application/pdf`, `%PDF`). | `sf-09-invoice.spec.ts`, `02-booking-payment-invoice.test.ts` |
| **TC-SF09-N01** | Negatif | Invoice ditolak / tombol tidak tampil saat status masih `Pending` | 1. Buka `/reservations/:id` untuk reservasi `Pending`.<br>2. Cek endpoint `GET /api/reservations/:id/invoice`. | Reservasi `Pending` | Tombol `"Unduh Invoice PDF"` tidak ada di UI, API mengembalikan `400`. | `sf-09-invoice.spec.ts`, `02-booking-payment-invoice.test.ts` |

---

### SF-10: Profil (`/me`), Sesi & Logout (3 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF10-P01** | Positif | Mengambil data profil (`/api/auth/me`) dengan token valid | 1. Kirim `GET /api/auth/me` dengan Bearer token valid. | Token `guest1` | Status `200 OK`, mengembalikan profil pengguna. | `01-auth-public.test.ts` |
| **TC-SF10-P02** | Positif | Logout melalui API `/api/auth/logout` | 1. Kirim `POST /api/auth/logout` dengan Bearer token valid. | Token `guest1` | Status `200 OK`. | `01-auth-public.test.ts` |
| **TC-SF10-P03** | Positif | Klik tombol `"Keluar"` di Navbar menghapus sesi dan ke `/` | 1. Login Tamu.<br>2. Klik `"Keluar"` (via menu mobile di layar mobile). | `guest@example.com` | Browser kembali ke `/` dan tombol `"Masuk"` tampil kembali. | `sf-10-logout.spec.ts` |
| **TC-SF10-N01** | Negatif | Akses `/api/auth/me` tanpa token ditolak | 1. Kirim `GET /api/auth/me` tanpa header `Authorization`. | - | Status `401 Unauthorized`. | `01-auth-public.test.ts` |
| **TC-SF10-N02** | Negatif | Token tidak valid/kedaluwarsa ditolak dan diarahkan ke `/login` | 1. Isi `localStorage.token` dengan string invalid lalu buka `/reservations`. | `invalid.expired.token` | API `/me` menolak (`403`), token dihapus, UI mengarahkan ke `/login`. | `sf-10-logout.spec.ts`, `01-auth-public.test.ts` |

---

### SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC) (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF11-P01** | Positif | API Dashboard Admin mengembalikan okupansi & pendapatan | 1. Login Admin lalu panggil `GET /api/admin/dashboard`. | Token `admin` | Status `200 OK`, menampilkan `occupiedUnitsNow` & `monthlyTotal`. | `03-admin-operations.test.ts` |
| **TC-SF11-P02** | Positif | Admin membuka `/admin` dan melihat statistik dashboard | 1. Login sebagai `admin@homestay.com`.<br>2. Periksa tampilan `/admin`. | `admin@homestay.com` | Heading, metrik Okupansi, dan Pendapatan tampil tanpa console error. | `sf-11-admin-dashboard-rbac.spec.ts` |
| **TC-SF11-N01** | Negatif | Tamu (`Guest`) ditolak mengakses seluruh endpoint & URL `/admin` | 1. Login sebagai `Guest`.<br>2. Buka `/admin` di browser & panggil API `/api/admin/*`. | `guest@example.com` | Browser dialihkan keluar dari `/admin`; semua endpoint admin API mengembalikan `403`. | `sf-11-admin-dashboard-rbac.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF11-N02** | Negatif | Pengunjung anonim membuka `/admin` diarahkan ke `/login` | 1. Tanpa login, akses `/admin`. | - | Browser diarahkan ke `/login`. | `sf-11-admin-dashboard-rbac.spec.ts` |

---

### SF-12: CRUD Kamar, Unit & Soft Delete (`Admin`) (4 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF12-P01** | Positif | Admin membuat tipe kamar baru via UI `/admin/rooms` | 1. Login Admin, buka `/admin/rooms`.<br>2. Klik `"Tambah Kamar"`, isi Nama Kamar, klik `"Buat Kamar"`. | `E2E Villa ...` | Kamar tampil pada tabel `/admin/rooms` (API `201`). | `sf-12-admin-rooms.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF12-P02** | Positif | Admin menambah unit fisik pada kamar via `"Kelola Unit"` | 1. Pada baris kamar, klik `"Kelola Unit"`.<br>2. Isi nomor unit `505`, klik `"Tambah"`. | `unitNumber: "505"` | Unit `505` tersimpan dan tampil pada daftar unit (API `201`). | `sf-12-admin-rooms.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF12-P03** | Positif | Admin mengubah nama dan melakukan soft-delete kamar via UI | 1. Klik ikon Edit, ubah nama kamar, klik `"Simpan Perubahan"`.<br>2. Klik ikon Hapus → `"Ya, Hapus"`. | `E2E Villa Edited ...` | Kamar terperbarui lalu ter-soft-delete dan hilang dari tabel & katalog publik. | `sf-12-admin-rooms.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF12-P04** | Positif | Filter tab status `Semua` / `Tersedia` / `Perbaikan` berfungsi | 1. Di `/admin/rooms`, klik tab `"Tersedia (...)"`, `"Perbaikan (...)"`, lalu `"Semua (...)"`. | - | Tabel kamar menyaring baris sesuai tab status yang dipilih. | `sf-12-admin-rooms.spec.ts` |
| **TC-SF12-N01** | Negatif | Menghapus kamar yang masih memiliki reservasi aktif ditolak | 1. Buat kamar + reservasi `Pending`.<br>2. Di `/admin/rooms` klik Hapus → `"Ya, Hapus"`. | Kamar dengan reservasi `Pending` | Muncul pesan `"masih memiliki reservasi aktif"` (API `409`) dan kamar tidak terhapus. | `sf-12-admin-rooms.spec.ts`, `03-admin-operations.test.ts` |

---

### SF-13: CRUD Fasilitas (`Admin`) (4 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF13-P01** | Positif | Admin menambah fasilitas baru via UI `/admin/facilities` | 1. Login Admin, buka `/admin/facilities`.<br>2. Klik `"Tambah Fasilitas"`, isi nama baru, klik `"Tambah Fasilitas"`. | `E2E Fasilitas ...` | Fasilitas tampil pada tabel (API `201`). | `sf-13-admin-facilities.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF13-P02** | Positif | Admin mengubah nama fasilitas via modal Edit | 1. Klik ikon Edit pada baris fasilitas.<br>2. Ubah nama, klik `"Simpan Perubahan"`. | `E2E Fasilitas Edit ...` | Nama fasilitas pada tabel langsung terperbarui (API `200`). | `sf-13-admin-facilities.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF13-P03** | Positif | Admin menghapus fasilitas via modal Konfirmasi | 1. Klik ikon Hapus pada baris fasilitas → `"Ya, Hapus"`. | Fasilitas uji | Pesan `"Fasilitas ... berhasil dihapus"` tampil (API `200`). | `sf-13-admin-facilities.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF13-P04** | Positif | Daftar master fasilitas tampil di `/admin/facilities` | 1. Buka `/admin/facilities` dan pastikan tabel terisi. | - | Tabel master fasilitas tampil tanpa error. | `sf-13-admin-facilities.spec.ts` |
| **TC-SF13-N01** | Negatif | Tambah fasilitas dengan nama kosong ditolak | 1. Kirim `POST /api/admin/facilities` dengan `name: ""`. | `name: ""` | Status `422 Unprocessable Entity`. | `03-admin-operations.test.ts` |
| **TC-SF13-N02** | Negatif | Tambah fasilitas dengan nama duplikat (`AC`) ditolak | 1. Di `/admin/facilities` klik `"Tambah Fasilitas"`, isi `"AC"`, lalu submit. | `name: "AC"` | Pesan error `"sudah ada"` tampil di modal (API `409`). | `sf-13-admin-facilities.spec.ts`, `03-admin-operations.test.ts` |

---

### SF-14: Galeri Foto Kamar (`Admin`) (3 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF14-P01** | Positif | Admin mengunggah multiple foto PNG via UI galeri | 1. Buka `/admin/rooms/:id/gallery`.<br>2. Pilih 2 file PNG pada `#gallery-file-input`.<br>3. Klik `"Unggah Sekarang"`. | `foto-1.png`, `foto-2.png` | Tampil `"Daftar Foto (2)"` dan badge `"Foto Utama"` (API `201`). | `sf-14-admin-gallery.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF14-P02** | Positif | Admin menetapkan foto lain sebagai foto utama | 1. Klik `"Jadikan Foto Utama"` pada foto non-utama. | `imageId` ke-2 | Pesan `"Foto utama berhasil diperbarui"` tampil (API `200`). | `sf-14-admin-gallery.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF14-P03** | Positif | Admin menghapus foto kamar dari galeri | 1. Klik `"Hapus Foto"` dan setujui dialog konfirmasi. | `imageId` | Jumlah foto berkurang menjadi `"Daftar Foto (1)"` (API `200`). | `sf-14-admin-gallery.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF14-N01** | Negatif | Upload tanpa file atau berkas bukan gambar ditolak | 1. Buka galeri tanpa memilih file (tombol unggah tidak muncul).<br>2. Kirim request upload kosong & upload `virus.txt` (`text/plain`). | Kosong / `text/plain` | Upload kosong ditolak `400`, file bukan gambar ditolak Multer (`>= 400`). | `sf-14-admin-gallery.spec.ts` |

---

### SF-15: Monitoring Reservasi Masuk (`Admin`) (2 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF15-P01** | Positif | Admin mencari kode booking dan membuka modal detail | 1. Login Admin, buka `/admin/reservations`.<br>2. Ketik kode booking di kolom pencarian, klik `"Terapkan"`.<br>3. Klik tombol `"Detail"`. | `bookingCode` valid | Baris reservasi tampil sesuai pencarian dan modal detail menampilkan data kamar & tamu. | `sf-15-admin-reservations.spec.ts` |
| **TC-SF15-P02** | Positif | Admin memfilter daftar reservasi berdasarkan status | 1. Kirim `GET /api/admin/reservations?status=Completed` (dan uji tab status). | `status=Completed` | Status `200 OK`, daftar `items` terfilter sesuai status. | `03-admin-operations.test.ts` |
| **TC-SF15-N01** | Negatif | Pencarian tidak cocok menampilkan pesan state kosong | 1. Di `/admin/reservations`, cari `"KODE-TIDAK-ADA-99999"`, klik `"Terapkan"`. | `KODE-TIDAK-ADA-99999` | Tampil `"Tidak ada data reservasi yang ditemukan"`. | `sf-15-admin-reservations.spec.ts` |

---

### SF-16: Check-in & Check-out Tamu (`Admin`, `BR-10`, `BR-11`) (3 Positif, 4 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF16-P01** | Positif | Lookup kode booking valid hari ini memenuhi syarat Check-in | 1. Buat & lunasi reservasi bertanggal Check-in hari ini.<br>2. Buka `/admin/checkin`, ketik kode booking, klik `"Verifikasi Kode"`. | `bookingCode` lunas hari ini | Kartu hasil tampil hijau dengan judul `"Memenuhi Syarat Check-in Hari Ini"`. | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF16-P02** | Positif | Admin memproses Check-in tamu (`Confirmed` → `Checked-in`) | 1. Setelah lookup valid, klik `"Konfirmasi Check-in & Serahkan Kunci"`. | `todayResId` (`Confirmed`) | Tampil `"Check-in berhasil dikonfirmasi"`, status menjadi `Checked-in` (API `200`). | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF16-P03** | Positif | Admin memproses Check-out tamu (`Checked-in` → `Completed`) | 1. Setelah status `Checked-in`, klik `"Proses Check-out & Selesaikan Menginap"`. | `todayResId` (`Checked-in`) | Tampil `"Check-out berhasil diproses"`, status menjadi `Completed` (API `200`). | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF16-N01** | Negatif | Lookup kode booking tidak terdaftar ditolak | 1. Di `/admin/checkin`, ketik `"HSR-INVALID-9999"`, klik `"Verifikasi Kode"`. | `HSR-INVALID-9999` | Tampil pesan error tidak ditemukan (API `404`). | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF16-N02** | Negatif | Reservasi belum lunas (`Pending`) ditolak Check-in | 1. Lookup kode booking reservasi `Pending` di `/admin/checkin` (atau `POST /check-in`). | Reservasi `Pending` | Tombol `"Check-in Tidak Tersedia"` nonaktif + pesan `"belum lunas"` (API `400`). | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF16-N03** | Negatif | Reservasi `Confirmed` tanggal mendatang ditolak Check-in (`BR-10`) | 1. Lookup reservasi `Confirmed` bertanggal H+5 pada hari ini di `/admin/checkin`. | Reservasi tanggal H+5 | Tombol `"Check-in Tidak Tersedia"` nonaktif + pesan `"Belum memasuki jadwal Check-in"` (API `400`). | `sf-16-admin-checkin.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF16-N04** | Negatif | Check-out sebelum tamu melakukan Check-in ditolak (`BR-11`) | 1. Kirim `POST /api/admin/reservations/:id/check-out` saat status masih `Confirmed`. | Reservasi belum Check-in | Status `400 Bad Request`. | `03-admin-operations.test.ts` |

---

### SF-17: Laporan Pendapatan Bulanan (`Admin`, `BR-16`) (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF17-P01** | Positif | Melihat rekap pendapatan bulan berjalan & mengekspor CSV via UI | 1. Pastikan ada transaksi `Settlement` di bulan berjalan.<br>2. Buka `/admin/reports`, cek tombol `"Cetak / Simpan PDF"` & klik `"Ekspor CSV"`. | Bulan & tahun berjalan | Ringkasan tampil, event download menghasilkan file `.csv` (API `200`). | `sf-17-admin-reports.spec.ts`, `03-admin-operations.test.ts` |
| **TC-SF17-P02** | Positif | Mengambil data laporan bulanan akurat via API | 1. Panggil `GET /api/admin/reports/monthly?month=...&year=...`. | Bulan berjalan | `summary.totalRevenue` cocok dengan total transaksi `Settlement`. | `03-admin-operations.test.ts` |
| **TC-SF17-N01** | Negatif | Periode tanpa transaksi lunas menampilkan state kosong di UI | 1. Di `/admin/reports`, ubah dropdown Bulan/Tahun ke 2 tahun lalu. | Januari 2 tahun lalu | Tampil `"Tidak ada data pada periode yang dipilih"` dan tombol `"Ekspor CSV"` nonaktif. | `sf-17-admin-reports.spec.ts` |
| **TC-SF17-N02** | Negatif | Parameter bulan di luar rentang valid (`1–12`) ditolak API | 1. Kirim `GET /api/admin/reports/monthly?month=13&year=2026`. | `month=13` | Status `400 Bad Request` (`INVALID_REPORT_PERIOD`). | `03-admin-operations.test.ts` |
