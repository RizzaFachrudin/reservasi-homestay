# Dokumen Skenario & Langkah-Langkah Pengujian (Cypress.js Test Cases)

**Project:** Sistem Informasi Reservasi Homestay (*Homestay Kita*)  
**Tech Stack:** React JS (Front End) & Express JS (Back End)  
**Tool Pengujian:** Cypress.js v16.5.1 (Front End UI & Back End API)  
**Tanggal Pembaruan:** 12 Desember 2026  

---

## 1. Ringkasan Jumlah Skenario Positif & Negatif per Fitur

Seluruh pengujian dipecah menjadi **79 skenario terperinci** (**44 Skenario Positif** + **35 Skenario Negatif**) pada **SF-1 s.d. SF-17**, yang diimplementasikan ke dalam **20 file spec Cypress.js** (**3 file Back End API** berisi 20 blok `it()` dan **17 file Front End UI** berisi 52 blok `it()` — total **72 test otomatis Cypress**, **100% PASS**).

| Kode | Nama Fitur | Cypress UI (`it()`) | Skenario Positif (UI + API) | Skenario Negatif (UI + API) | Total Skenario | File Spec Cypress.js |
| --- | --- | :---: | :---: | :---: | :---: | --- |
| **SF-1** | Registrasi Akun Tamu | 1 P, 2 N | 1 | 2 | 3 | `ui/sf-01-register.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **SF-2** | Login (Tamu & Admin) + Redirect | 3 P, 2 N | 3 | 2 | 5 | `ui/sf-02-login.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **SF-3** | Landing Page Publik, Navbar & About Us | 3 P, 1 N | 4 | 2 | 6 | `ui/sf-03-landing-and-about.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **SF-4** | Pencarian & Ketersediaan Kamar | 2 P, 2 N | 2 | 3 | 5 | `ui/sf-04-search.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **SF-5** | Katalog, Detail Kamar & Kalender | 2 P, 1 N | 2 | 1 | 3 | `ui/sf-05-room-detail.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **SF-6** | Pemesanan, Login Gate & Anti-Bentrok | 2 P, 2 N | 2 | 3 | 5 | `ui/sf-06-booking.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **SF-7** | Pembayaran, Webhook & Pembatalan | 2 P, 1 N | 4 | 3 | 7 | `ui/sf-07-payment.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **SF-8** | Riwayat Reservasi & Tiket Check-in | 2 P, 2 N | 2 | 3 | 5 | `ui/sf-08-reservations-ticket.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **SF-9** | Unduh Invoice PDF | 1 P, 1 N | 1 | 1 | 2 | `ui/sf-09-invoice.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **SF-10** | Profil (`/me`), Sesi & Logout | 1 P, 1 N | 3 | 2 | 5 | `ui/sf-10-logout.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **SF-11** | Dashboard Admin & RBAC | 1 P, 2 N | 2 | 2 | 4 | `ui/sf-11-admin-dashboard-rbac.cy.js`, `api/api-03-admin-operations.cy.js` |
| **SF-12** | CRUD Kamar, Unit & Soft Delete | 2 P, 1 N | 4 | 1 | 5 | `ui/sf-12-admin-rooms.cy.js`, `api/api-03-admin-operations.cy.js` |
| **SF-13** | CRUD Fasilitas | 1 P, 1 N | 4 | 2 | 6 | `ui/sf-13-admin-facilities.cy.js`, `api/api-03-admin-operations.cy.js` |
| **SF-14** | Galeri Foto Kamar | 1 P, 1 N | 3 | 1 | 4 | `ui/sf-14-admin-gallery.cy.js`, `api/api-03-admin-operations.cy.js` |
| **SF-15** | Monitoring Reservasi Admin | 1 P, 1 N | 2 | 1 | 3 | `ui/sf-15-admin-reservations.cy.js`, `api/api-03-admin-operations.cy.js` |
| **SF-16** | Check-in & Check-out Tamu | 1 P, 3 N | 3 | 4 | 7 | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **SF-17** | Laporan Pendapatan Bulanan | 1 P, 1 N | 2 | 2 | 4 | `ui/sf-17-admin-reports.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TOTAL** | **Seluruh Fitur (SF-1 s.d. SF-17)** | **27 P, 25 N (52 UI + 20 API = 72 Cypress)** | **44** | **35** | **79** | **20 File Spec Cypress.js (`100% PASS`)** |

---

## 2. Rincian Skenario & Langkah-Langkah Pengetesan per Fitur

### SF-1: Registrasi Akun Tamu (1 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF01-P01** | Positif | Registrasi akun tamu baru berhasil | 1. Buka `/register` (`cy.visit('/register')`).<br>2. Isi `#name`, `#email`, `#password` (≥ 8 karakter), dan `#phone`.<br>3. Klik tombol `Daftar` (serta uji API `POST /api/auth/register`). | `cy-reg-*@example.com`, `password123`, `081234567899` | UI mengarahkan ke `/`, API mengembalikan `201 Created` dengan `role: "Guest"`. | `ui/sf-01-register.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF01-N01** | Negatif | Registrasi dengan email duplikat ditolak | 1. Buka `/register`.<br>2. Isi email yang sudah terdaftar (`guest@example.com`).<br>3. Klik `Daftar` (serta `POST /api/auth/register`). | `email: "guest@example.com"` | Pesan `"Email sudah terdaftar"` tampil di UI, API mengembalikan `409 Conflict`. | `ui/sf-01-register.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF01-N02** | Negatif | Registrasi dengan input tidak valid ditolak | 1. Buka `/register`, isi password `< 8` karakter (`12345`), klik `Daftar`.<br>2. Di API kirim payload invalid (`name: ""`, `email: "bukan-email"`). | `password: "12345"` | UI menampilkan `"Password minimal 8 karakter"`, API mengembalikan `422`. | `ui/sf-01-register.cy.js`, `api/api-01-auth-and-public.cy.js` |

---

### SF-2: Login (Tamu & Admin) dan Redirect (3 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF02-P01** | Positif | Login akun Tamu valid | 1. Buka `/login`.<br>2. Isi `#email` dan `#password` Tamu.<br>3. Klik `Login` (dan `POST /api/auth/login`). | `guest@example.com` / `guest123` | API `200 OK` dengan JWT token, UI mengarahkan ke `/`. | `ui/sf-02-login.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF02-P02** | Positif | Login akun Admin valid | 1. Buka `/login`.<br>2. Isi `#email` dan `#password` Admin.<br>3. Klik `Login`. | `admin@homestay.com` / `admin123` | API `200 OK` (`role: "Admin"`), UI mengarahkan ke `/admin`. | `ui/sf-02-login.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF02-P03** | Positif | Login dengan parameter `redirect` kembali ke tujuan | 1. Buka `/login?redirect=%2Frooms`.<br>2. Isi kredensial Tamu lalu klik `Login`. | `guest@example.com` / `guest123` | Setelah login, browser otomatis mengarah ke `/rooms`. | `ui/sf-02-login.cy.js` |
| **TC-SF02-N01** | Negatif | Login dengan password salah ditolak | 1. Buka `/login`, masukkan password salah, klik `Login` (dan `POST /api/auth/login`). | `guest@example.com` / `password-salah-123` | UI menampilkan `"Email atau password salah"`, API mengembalikan `401 Unauthorized`. | `ui/sf-02-login.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF02-N02** | Negatif | Open redirect eksternal diabaikan (`BR-19`) | 1. Buka `/login?redirect=//evil.example.com`.<br>2. Login sebagai Tamu. | `redirect=//evil.example.com` | Redirect eksternal ditolak, pengguna diarahkan ke `/`. | `ui/sf-02-login.cy.js` |

---

### SF-3: Landing Page Publik, Navbar & About Us (4 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF03-P01** | Positif | Health check & endpoint publik terbuka tanpa login | 1. Kirim `cy.request('GET', ...)` ke `/health`, `/api/rooms?featured=true`, dan `/api/facilities` tanpa token. | - | Semua endpoint mengembalikan `200 OK`. | `api/api-01-auth-and-public.cy.js` |
| **TC-SF03-P02** | Positif | Landing page `/` tampil penuh tanpa login & responsif | 1. Buka `/` pada viewport desktop (`1280×800`) dan mobile (`390×844`).<br>2. Verifikasi hero, `"Kamar Unggulan"`, dan `scrollWidth <= innerWidth + 2`. | - | Tampil utuh tanpa pesan error dan bebas horizontal overflow. | `ui/sf-03-landing-and-about.cy.js` |
| **TC-SF03-P03** | Positif | Navigasi ke `/about` (Tentang Kami) via Navbar | 1. Buka `/`, klik tautan `"Tentang Kami"` di Navbar. | - | URL berubah ke `/about`, informasi jam `13:00 WIB` dan `11:00 – 12:00 WIB` tampil. | `ui/sf-03-landing-and-about.cy.js` |
| **TC-SF03-P04** | Positif | Navbar 2 keadaan menyesuaikan status login | 1. Periksa tautan `"Masuk"` saat belum login.<br>2. Login Tamu lalu periksa tombol `"Keluar"`. | `guest@example.com` | Navbar berubah sesuai status autentikasi. | `ui/sf-03-landing-and-about.cy.js` |
| **TC-SF03-N01** | Negatif | Kamar berstatus `Maintenance` tersembunyi dari publik | 1. Buat kamar `Maintenance`, lalu panggil `GET /api/rooms?featured=true`. | Kamar `Maintenance` | Kamar `Maintenance` tidak muncul di daftar publik. | `api/api-01-auth-and-public.cy.js` |
| **TC-SF03-N02** | Negatif | Pesan gagal muat & tombol `Muat Ulang` saat API error lalu pulih | 1. Intercept `GET **/api/rooms*` membalas `500`, buka `/`.<br>2. Verifikasi pesan error, ubah intercept ke `continue()`, klik `"Muat Ulang"`. | Status `500` → `200` | Tampil `"Gagal memuat data kamar dan fasilitas..."` dan pulih setelah klik `"Muat Ulang"`. | `ui/sf-03-landing-and-about.cy.js` |

---

### SF-4: Pencarian & Ketersediaan Kamar (2 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF04-P01** | Positif | Cari kamar tersedia dari form landing page | 1. Buka `/`, isi Check-in (H+10) & Check-out (H+12), klik `"Cari"` (dan uji `GET /api/rooms/available`). | H+10 s.d. H+12 | Masuk ke `/rooms?check_in=...`, menampilkan `"Kamar yang Tersedia"`, API `200`. | `ui/sf-04-search.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF04-P02** | Positif | Filter ulang tanggal & tombol `Reset` di `/rooms` | 1. Buka `/rooms`, isi tanggal (H+15..H+17), klik `"Cek Ketersediaan"`, lalu klik `"Reset"`. | H+15 s.d. H+17 | Daftar terfilter lalu kembali ke katalog penuh saat `"Reset"`. | `ui/sf-04-search.cy.js` |
| **TC-SF04-N01** | Negatif | Pencarian tanggal check-in di masa lampau ditolak | 1. Kirim `GET /api/rooms/available` dengan `check_in` 5 hari lalu. | `check_in = H-5` | Status `400 Bad Request`. | `api/api-01-auth-and-public.cy.js` |
| **TC-SF04-N02** | Negatif | Pencarian dengan `check_out <= check_in` ditolak | 1. Buka `/rooms?check_in=<H+8>&check_out=<H+6>&guests=1&rooms=1` (dan API). | `check_in = H+8`, `check_out = H+6` | Pesan `"Tanggal check-out harus setelah tanggal check-in"` tampil (API `400`). | `ui/sf-04-search.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF04-N03** | Negatif | Kapasitas tamu melebihi seluruh kamar tampilkan kosong | 1. Buka `/rooms?check_in=...&check_out=...&guests=10&rooms=1`. | `guests=10` | UI menampilkan `"Kamar Tidak Tersedia"`. | `ui/sf-04-search.cy.js` |

---

### SF-5: Katalog, Detail Kamar & Kalender Ketersediaan (2 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF05-P01** | Positif | Detail kamar menampilkan harga, fasilitas & tombol pesan | 1. Buka `/rooms`, klik kartu kamar pertama (serta cek `GET /api/rooms/1`). | Kamar `Available` | Harga `/ malam`, unit, dan `"Pesan Kamar (Login Diperlukan)"` tampil (`200`). | `ui/sf-05-room-detail.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF05-P02** | Positif | Navigasi bulan pada kalender ketersediaan | 1. Di `/rooms/:id`, klik tombol `button[title="Bulan berikutnya"]` (serta cek `GET /availability`). | Bulan berjalan | Kalender berganti bulan tanpa error (`200`). | `ui/sf-05-room-detail.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF05-N01** | Negatif | Detail kamar `Maintenance` ditolak | 1. Buat kamar `Maintenance`, buka `/rooms/:id` (dan `GET /api/rooms/:id`). | Kamar `Maintenance` | UI menampilkan `"Kamar Tidak Tersedia"`, API `404 Not Found`. | `ui/sf-05-room-detail.cy.js`, `api/api-01-auth-and-public.cy.js` |

---

### SF-6: Pemesanan Kamar, Login Gate & Anti-Bentrok (2 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF06-P01** | Positif | Login Gate → redirect `/booking` → konfirmasi pemesanan → `/payment` | 1. Di `/rooms/:id` isi tanggal (H+40..H+42), klik `"Pesan Kamar (Login Diperlukan)"`.<br>2. Login sebagai Tamu.<br>3. Klik `"Konfirmasi & Lanjutkan Pembayaran"`. | `guest@example.com`, H+40..H+42 | Kembali ke `/booking/:id` dengan tanggal utuh, reservasi `Pending` terbentuk, masuk `/payment/:id`. | `ui/sf-06-booking.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF06-P02** | Positif | Halaman `/booking` menghitung malam & total harga otomatis | 1. Login Tamu, buka `/booking/1?check_in=<H+43>&check_out=<H+46>&guests=1&rooms=1`. | Durasi 3 malam | Tampil `"3 Malam"` dan nominal `"Total Pembayaran"` otomatis. | `ui/sf-06-booking.cy.js` |
| **TC-SF06-N01** | Negatif | Akses booking tanpa login ditolak | 1. Tanpa login, buka `/booking/1` dan kirim `POST /api/reservations` tanpa token. | - | Browser diarahkan ke `/login`; API mengembalikan `401 Unauthorized`. | `ui/sf-06-booking.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF06-N02** | Negatif | Memesan kamar saat unit penuh di tanggal sama ditolak (`409` UI) | 1. Pesan kamar 1 unit untuk H+48..H+50 via API.<br>2. Coba pesan kamar & tanggal sama lewat UI `/booking/:id`. | Kamar penuh | UI menampilkan `"Kamar Tidak Lagi Tersedia"`. | `ui/sf-06-booking.cy.js` |
| **TC-SF06-N03** | Negatif | Race condition: 2 request paralel untuk 1 unit (`BR-07`) | 1. Kirim 2 `fetch` `POST /api/reservations` paralel (`Promise.all`) dari 2 akun berbeda. | Kamar 1 unit | Tepat 1 request `201 Created` dan 1 request `409 Conflict`. | `api/api-02-booking-payment-invoice.cy.js` |

---

### SF-7: Pembayaran, Webhook & Pembatalan (4 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF07-P01** | Positif | Webhook `settlement` valid mengonfirmasi pembayaran di `/payment/:id` | 1. Buka `/payment/:id` (`Pending`).<br>2. Kirim `POST /api/payments/webhook` dengan `settlement` & SHA-512 valid, reload halaman. | `transaction_status: "settlement"` | API `200`, UI menampilkan `"Tagihan Lunas (Settlement)"` & `bookingCode`. | `ui/sf-07-payment.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF07-P02** | Positif | Pembatalan manual pesanan `Pending` melalui modal UI | 1. Di `/payment/:id`, klik `"Batalkan Pesanan Ini"` → `"Ya, Batalkan Pesanan"`. | Reservasi `Pending` | Status berubah `Cancelled` dan tampil tombol `"Pesan Ulang Kamar Ini"`. | `ui/sf-07-payment.cy.js` |
| **TC-SF07-P03** | Positif | Pembatalan manual API melepas unit kamar | 1. Kirim `POST /api/reservations/:id/cancel`, lalu buat booking baru di tanggal sama dengan akun lain. | Akun `g1` & `g2` | Cancel `200`, pemesanan baru langsung berhasil (`201`). | `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF07-P04** | Positif | Webhook `expire` membatalkan reservasi & melepas unit | 1. Kirim `POST /api/payments/webhook` valid dengan `transaction_status: "expire"`. | `transaction_status: "expire"` | Status reservasi → `Cancelled` dan payment → `Expire` (`200`). | `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF07-N01** | Negatif | Webhook dengan signature tidak valid ditolak (`BR-09`) | 1. Kirim `POST /api/payments/webhook` dengan `signature_key: "invalid-signature"`. | Signature salah | Status `401 Unauthorized`. | `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF07-N02** | Negatif | Webhook dengan `gross_amount` tidak sesuai ditolak | 1. Kirim webhook dengan `gross_amount: "100000.00"` untuk tagihan `700000.00`. | `100000.00` | Status `400 Bad Request`. | `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF07-N03** | Negatif | Tamu lain dilarang mengakses `/payment/:id` atau `/cancel` milik orang lain | 1. Login Guest 2, buka `/payment/:id` (atau `POST /cancel`) milik Guest 1. | Akun berbeda | UI menolak dengan pesan akses/tidak ditemukan; API `403 Forbidden`. | `ui/sf-07-payment.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |

---

### SF-8: Riwayat Reservasi & Tiket Check-in Digital (2 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF08-P01** | Positif | Riwayat `/reservations`, filter tab & tiket digital aktif | 1. Login pemilik reservasi lunas, buka `/reservations`, klik tab `"Terkonfirmasi / Check-in"`.<br>2. Buka `/reservations/:id` (dan cek API `/me` & `/:id`). | Reservasi `Confirmed` | `bookingCode` tampil di daftar, filter tab, dan tiket digital (`200`). | `ui/sf-08-reservations-ticket.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF08-P02** | Positif | Kode booking disamarkan selama masih `Pending` | 1. Buat reservasi `Pending`, cek API & buka `/reservations`. | Reservasi `Pending` | API mengembalikan `bookingCode: null`, UI tampilkan `"Kode Check-in Terbit Setelah Bayar"`. | `ui/sf-08-reservations-ticket.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF08-N01** | Negatif | Akun tanpa reservasi melihat pesan kosong di `/reservations` | 1. Daftar akun baru, buka `/reservations`. | Akun kosong | Tampil `"Belum Ada Riwayat Reservasi"`. | `ui/sf-08-reservations-ticket.cy.js` |
| **TC-SF08-N02** | Negatif | Tamu lain dilarang melihat detail tiket milik orang lain (`BR-15`) | 1. Login Guest 2, buka `/reservations/:id` (dan `GET /api/reservations/:id`) milik Guest 1. | Akun berbeda | UI menampilkan `"Reservasi Tidak Ditemukan"`, API mengembalikan `403`. | `ui/sf-08-reservations-ticket.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF08-N03** | Negatif | Rute `/reservations` dilindungi dari token rusak | 1. Set token tidak valid lalu buka `/reservations`. | `invalid.expired.token` | Redirect ke `/login`. | `ui/sf-10-logout.cy.js` |

---

### SF-9: Unduh Invoice PDF (1 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF09-P01** | Positif | Mengunduh Invoice PDF setelah pembayaran `Settlement` | 1. Buka `/reservations/:id` reservasi lunas, klik `"Unduh Invoice PDF"` (dan cek API `/invoice`). | Reservasi `Settlement` | File `.pdf` terunduh ke `cypress/downloads` (API `200`, `application/pdf`, `%PDF`). | `ui/sf-09-invoice.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |
| **TC-SF09-N01** | Negatif | Invoice ditolak saat status masih `Pending` | 1. Buka `/reservations/:id` (`Pending`) dan panggil `GET /api/reservations/:id/invoice`. | Reservasi `Pending` | Tombol unduh tidak ada di UI, API mengembalikan `400`. | `ui/sf-09-invoice.cy.js`, `api/api-02-booking-payment-invoice.cy.js` |

---

### SF-10: Profil (`/me`), Sesi & Logout (3 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF10-P01** | Positif | Mengambil data profil (`GET /api/auth/me`) | 1. Kirim `GET /api/auth/me` dengan token JWT valid. | Token `guest` | Status `200 OK` beserta data profil. | `api/api-01-auth-and-public.cy.js` |
| **TC-SF10-P02** | Positif | Logout API (`POST /api/auth/logout`) | 1. Kirim `POST /api/auth/logout` dengan token JWT valid. | Token `guest` | Status `200 OK`. | `api/api-01-auth-and-public.cy.js` |
| **TC-SF10-P03** | Positif | Klik `"Keluar"` di UI menghapus sesi | 1. Login Tamu, klik `"Keluar"` di Navbar. | `guest@example.com` | Browser ke `/` dan tombol `"Masuk"` tampil lagi. | `ui/sf-10-logout.cy.js` |
| **TC-SF10-N01** | Negatif | Akses `/api/auth/me` tanpa token ditolak | 1. Kirim `GET /api/auth/me` tanpa header `Authorization`. | - | Status `401 Unauthorized`. | `api/api-01-auth-and-public.cy.js` |
| **TC-SF10-N02** | Negatif | Token tidak valid ditolak API & diarahkan ke `/login` | 1. Kirim `/api/auth/me` dengan token rusak, dan muat `/reservations` dengan token rusak di `localStorage`. | `invalid.expired.token` | API `403 Forbidden`, UI mengarahkan ke `/login`. | `ui/sf-10-logout.cy.js`, `api/api-01-auth-and-public.cy.js` |

---

### SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC) (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF11-P01** | Positif | API Dashboard Admin (`GET /api/admin/dashboard`) | 1. Panggil `GET /api/admin/dashboard` dengan token Admin. | Token `admin` | Status `200 OK`, `occupiedUnitsNow` dan `monthlyTotal` terisi akurat. | `api/api-03-admin-operations.cy.js` |
| **TC-SF11-P02** | Positif | Admin melihat statistik & card `Reservasi Terbaru` di `/admin` | 1. Login Admin (`admin@homestay.com`), periksa halaman `/admin`. | `admin@homestay.com` | Statistik okupansi, pendapatan, dan heading `Reservasi Terbaru` tampil. | `ui/sf-11-admin-dashboard-rbac.cy.js` |
| **TC-SF11-N01** | Negatif | Tamu (`Guest`) ditolak mengakses endpoint & URL `/admin` | 1. Login Guest, buka `/admin` di browser & panggil `/api/admin/*`. | `guest@example.com` | UI dialihkan keluar dari `/admin`, API mengembalikan `403 Forbidden`. | `ui/sf-11-admin-dashboard-rbac.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF11-N02** | Negatif | Pengunjung belum login membuka `/admin` diarahkan ke `/login` | 1. Tanpa login, buka `/admin`. | - | Browser diarahkan ke `/login`. | `ui/sf-11-admin-dashboard-rbac.cy.js` |

---

### SF-12: CRUD Kamar, Unit & Soft Delete (`Admin`) (4 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF12-P01** | Positif | Admin menambah tipe kamar baru via UI & API | 1. Buka `/admin/rooms`, klik `"Tambah Kamar"`, isi nama, klik `"Buat Kamar"`. | `CY Villa ...` | Kamar baru tampil di tabel `/admin/rooms` (`201`). | `ui/sf-12-admin-rooms.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF12-P02** | Positif | Admin menambah unit fisik via `"Kelola Unit"` | 1. Klik `"Kelola Unit"`, isi nomor unit `505`, klik `"Tambah"`. | `505` | Unit `505` tersimpan dan tampil pada modal unit (`201`). | `ui/sf-12-admin-rooms.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF12-P03** | Positif | Admin mengubah & soft-delete kamar tanpa reservasi aktif | 1. Edit nama kamar → `"Simpan Perubahan"`, lalu klik Hapus → `"Ya, Hapus"`. | `CY Villa Edited ...` | Kamar terperbarui lalu ter-soft-delete dan hilang dari katalog (`200`). | `ui/sf-12-admin-rooms.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF12-P04** | Positif | Filter status `Semua` / `Tersedia` / `Perbaikan` bekerja | 1. Di `/admin/rooms`, klik masing-masing tab filter status. | - | Tabel kamar merender sesuai status terpilih. | `ui/sf-12-admin-rooms.cy.js` |
| **TC-SF12-N01** | Negatif | Hapus kamar dengan reservasi aktif ditolak (`409`) | 1. Buat kamar dengan reservasi `Pending`.<br>2. Klik Hapus → `"Ya, Hapus"` (dan `DELETE /api/admin/rooms/:id`). | Kamar aktif dipesan | Muncul pesan `"masih memiliki reservasi aktif"` (API `409 Conflict`). | `ui/sf-12-admin-rooms.cy.js`, `api/api-03-admin-operations.cy.js` |

---

### SF-13: CRUD Fasilitas (`Admin`) (4 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF13-P01** | Positif | Admin menambah fasilitas baru | 1. Buka `/admin/facilities`, klik `"Tambah Fasilitas"`, isi nama, submit. | `CY Fasilitas ...` | Fasilitas tampil di tabel (`201`). | `ui/sf-13-admin-facilities.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF13-P02** | Positif | Admin mengubah nama fasilitas | 1. Klik Edit, ubah nama, klik `"Simpan Perubahan"`. | `CY Fasilitas Edit ...` | Nama fasilitas terperbarui (`200`). | `ui/sf-13-admin-facilities.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF13-P03** | Positif | Admin menghapus fasilitas | 1. Klik Hapus → `"Ya, Hapus"`. | Fasilitas uji | Pesan berhasil dihapus tampil (`200`). | `ui/sf-13-admin-facilities.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF13-P04** | Positif | Master daftar fasilitas tampil via UI & API | 1. Buka `/admin/facilities` dan panggil `GET /api/facilities`. | - | Daftar fasilitas termuat lengkap (`200`). | `ui/sf-13-admin-facilities.cy.js`, `api/api-01-auth-and-public.cy.js` |
| **TC-SF13-N01** | Negatif | Tambah fasilitas dengan nama kosong ditolak | 1. Kirim `POST /api/admin/facilities` dengan `name: ""`. | `name: ""` | Status `422 Unprocessable Entity`. | `api/api-03-admin-operations.cy.js` |
| **TC-SF13-N02** | Negatif | Tambah fasilitas duplikat (`AC`) ditolak | 1. Di modal Tambah Fasilitas isi `"AC"` dan submit (serta uji API). | `name: "AC"` | Pesan `"sudah ada"` tampil di modal, API mengembalikan `409 Conflict`. | `ui/sf-13-admin-facilities.cy.js`, `api/api-03-admin-operations.cy.js` |

---

### SF-14: Galeri Foto Kamar (`Admin`) (3 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF14-P01** | Positif | Admin mengunggah multiple foto PNG via UI galeri | 1. Buka `/admin/rooms/:id/gallery`.<br>2. Pilih 2 PNG lewat `cy.selectFile()`, klik `"Unggah Sekarang"`. | `foto-1.png`, `foto-2.png` | Tampil `"Daftar Foto (2)"` dan badge `"Foto Utama"` (`201`). | `ui/sf-14-admin-gallery.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF14-P02** | Positif | Admin menetapkan foto utama kamar | 1. Klik `button[title="Jadikan Foto Utama"]`. | `imageId` | Pesan `"Foto utama berhasil diperbarui"` tampil (`200`). | `ui/sf-14-admin-gallery.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF14-P03** | Positif | Admin menghapus foto kamar | 1. Klik `button[title="Hapus Foto"]` dan konfirmasi dialog. | `imageId` | Jumlah foto berkurang menjadi `"Daftar Foto (1)"` (`200`). | `ui/sf-14-admin-gallery.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF14-N01** | Negatif | Upload kosong atau file non-gambar ditolak | 1. Cek tombol `"Unggah Sekarang"` tidak ada sebelum memilih file.<br>2. Kirim upload kosong & `virus.txt` (`text/plain`). | Kosong / `text/plain` | Upload kosong `400`, file non-gambar ditolak (`>= 400`). | `ui/sf-14-admin-gallery.cy.js`, `api/api-03-admin-operations.cy.js` |

---

### SF-15: Monitoring Reservasi Masuk (`Admin`) (2 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF15-P01** | Positif | Admin mencari kode booking & membuka modal detail | 1. Buka `/admin/reservations`, cari kode booking, klik `"Terapkan"`.<br>2. Klik tombol Detail. | `bookingCode` valid | Baris tampil dan modal detail menampilkan data kamar & tamu. | `ui/sf-15-admin-reservations.cy.js` |
| **TC-SF15-P02** | Positif | Filter status reservasi via API | 1. Panggil `GET /api/admin/reservations?status=Completed`. | `status=Completed` | Status `200 OK` dengan item berstatus `Completed`. | `api/api-03-admin-operations.cy.js` |
| **TC-SF15-N01** | Negatif | Pencarian tidak cocok menampilkan pesan state kosong | 1. Di `/admin/reservations`, cari `"KODE-TIDAK-ADA-99999"`, klik `"Terapkan"`. | `KODE-TIDAK-ADA-99999` | Tampil `"Tidak ada data reservasi yang ditemukan"`. | `ui/sf-15-admin-reservations.cy.js` |

---

### SF-16: Check-in & Check-out Tamu (`Admin`, `BR-10`, `BR-11`) (3 Positif, 4 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF16-P01** | Positif | Verifikasi kode booking valid hari ini memenuhi syarat Check-in | 1. Buka `/admin/checkin`, ketik kode booking lunas hari ini, klik `"Verifikasi Kode"`. | `bookingCode` hari ini | Tampil `"Memenuhi Syarat Check-in Hari Ini"` (`200`, `canCheckIn: true`). | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF16-P02** | Positif | Admin memproses Check-in (`Confirmed` → `Checked-in`) | 1. Klik `"Konfirmasi Check-in & Serahkan Kunci"`. | `todayResId` | Tampil `"Check-in berhasil dikonfirmasi"`, status → `Checked-in` (`200`). | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF16-P03** | Positif | Admin memproses Check-out (`Checked-in` → `Completed`) | 1. Klik `"Proses Check-out & Selesaikan Menginap"`. | `todayResId` | Tampil `"Check-out berhasil diproses"`, status → `Completed` (`200`). | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF16-N01** | Negatif | Lookup kode booking tidak terdaftar ditolak | 1. Ketik `"HSR-INVALID-9999"` lalu klik `"Verifikasi Kode"`. | `HSR-INVALID-9999` | Pesan tidak ditemukan tampil di UI, API `404 Not Found`. | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF16-N02** | Negatif | Reservasi `Pending` (belum bayar) ditolak Check-in | 1. Lookup kode booking berstatus `Pending` di `/admin/checkin` (dan `POST /check-in`). | Reservasi `Pending` | Tombol `"Check-in Tidak Tersedia"` disabled, pesan `"belum lunas"` (API `400`). | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF16-N03** | Negatif | Reservasi tanggal mendatang ditolak Check-in (`BR-10`) | 1. Lookup kode booking lunas bertanggal H+5 di `/admin/checkin` (dan `POST /check-in`). | Tanggal H+5 | Tombol disabled, pesan `"Belum memasuki jadwal Check-in"` (API `400`). | `ui/sf-16-admin-checkin.cy.js`, `api/api-03-admin-operations.cy.js` |
| **TC-SF16-N04** | Negatif | Check-out sebelum Check-in ditolak (`BR-11`) | 1. Kirim `POST /api/admin/reservations/:id/check-out` saat status masih `Confirmed`. | Belum Check-in | Status `400 Bad Request`. | `api/api-03-admin-operations.cy.js` |

---

### SF-17: Laporan Pendapatan Bulanan (`Admin`, `BR-16`) (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | File Spec Cypress |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF17-P01** | Positif | Melihat laporan bulan berjalan & ekspor CSV via UI | 1. Buka `/admin/reports`, pastikan ada transaksi `Settlement`.<br>2. Periksa tombol `"Cetak / Simpan PDF"` aktif & klik `"Ekspor CSV"`. | Bulan berjalan | File `.csv` terunduh ke `cypress/downloads`. | `ui/sf-17-admin-reports.cy.js` |
| **TC-SF17-P02** | Positif | API Laporan Bulanan mengembalikan rekap akurat | 1. Kirim `GET /api/admin/reports/monthly?month=...&year=...`. | Bulan & tahun berjalan | Status `200 OK`, `summary.totalRevenue` cocok. | `api/api-03-admin-operations.cy.js` |
| **TC-SF17-N01** | Negatif | Periode tanpa data menampilkan pesan kosong & nonaktifkan CSV | 1. Di `/admin/reports`, pilih Januari 2 tahun lalu. | Jan 2 tahun lalu | Tampil `"Tidak ada data pada periode yang dipilih"`, tombol CSV disabled. | `ui/sf-17-admin-reports.cy.js` |
| **TC-SF17-N02** | Negatif | Parameter bulan invalid (`month=13`) ditolak API | 1. Kirim `GET /api/admin/reports/monthly?month=13&year=2026`. | `month=13` | Status `400 Bad Request`. | `api/api-03-admin-operations.cy.js` |
