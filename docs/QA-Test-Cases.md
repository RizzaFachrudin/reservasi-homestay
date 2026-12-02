# Dokumen Skenario & Langkah-Langkah Pengujian (Test Cases QA)

**Project:** Sistem Informasi Reservasi Homestay (*Homestay Kita*)  
**Tanggal:** 2 Desember 2026  
**Sumber Test Otomatis:**
- **Backend API Integration Tests (Jest + Supertest):** `backend/tests/01-auth-public.test.ts`, `backend/tests/02-booking-payment-invoice.test.ts`, `backend/tests/03-admin-operations.test.ts` (**3 suite, 19 blok `it`, 19 PASS**)
- **Browser E2E Tests (Playwright Desktop & Mobile):** `tests/e2e/01-public-and-about.spec.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts`, `tests/e2e/03-admin-rbac-and-pages.spec.ts` (**7 blok `test` × 2 viewport = 14 eksekusi, 14 PASS**)

---

## 1. Ringkasan Jumlah Skenario Positif & Negatif per Fitur

Karena beberapa blok `it(...)` / `test(...)` di test otomatis menguji alur end-to-end yang berisi beberapa sub-skenario sekaligus, tabel di bawah merinci jumlah **Use Case / Skenario Pengujian** aktual (Positif & Negatif) yang benar-benar diverifikasi untuk setiap fitur (**SF-1 s.d. SF-17**):

| Kode | Nama Fitur | Positif | Negatif | Total | Sumber Pengujian |
| --- | --- | :---: | :---: | :---: | --- |
| **SF-1** | Registrasi Akun Tamu | 1 | 2 | 3 | `backend/tests/01-auth-public.test.ts` |
| **SF-2** | Login (Tamu & Admin) + Redirect | 3 | 2 | 5 | `01-auth-public.test.ts`, `tests/e2e/02-auth-booking-cancel.spec.ts` |
| **SF-3** | Landing Page Publik, Health & About Us | 4 | 1 | 5 | `01-auth-public.test.ts`, `tests/e2e/01-public-and-about.spec.ts` |
| **SF-4** | Pencarian & Ketersediaan Kamar | 2 | 2 | 4 | `01-auth-public.test.ts`, `tests/e2e/01-public-and-about.spec.ts` |
| **SF-5** | Katalog, Detail Kamar & Kalender | 2 | 1 | 3 | `01-auth-public.test.ts`, `tests/e2e/01-public-and-about.spec.ts` |
| **SF-6** | Pemesanan, Login Gate & Anti-Bentrok | 2 | 2 | 4 | `02-booking-payment-invoice.test.ts`, `02-auth-booking-cancel.spec.ts` |
| **SF-7** | Pembayaran, Webhook, Batal & Auto-Expire | 6 | 3 | 9 | `02-booking-payment-invoice.test.ts`, `02-auth-booking-cancel.spec.ts` |
| **SF-8** | Riwayat Reservasi & Tiket Check-in | 2 | 2 | 4 | `02-booking-payment-invoice.test.ts`, `02-auth-booking-cancel.spec.ts` |
| **SF-9** | Unduh Invoice PDF | 1 | 1 | 2 | `02-booking-payment-invoice.test.ts` |
| **SF-10** | Profil (`/me`) & Logout | 3 | 2 | 5 | `01-auth-public.test.ts`, `02-auth-booking-cancel.spec.ts` |
| **SF-11** | Dashboard Admin & RBAC | 2 | 2 | 4 | `03-admin-operations.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **SF-12** | CRUD Kamar, Unit & Soft Delete | 4 | 1 | 5 | `03-admin-operations.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **SF-13** | CRUD Fasilitas | 4 | 2 | 6 | `03-admin-operations.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **SF-14** | Galeri Foto Kamar | 3 | 0 | 3 | `03-admin-operations.test.ts` |
| **SF-15** | Monitoring Reservasi Admin | 2 | 0 | 2 | `03-admin-operations.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **SF-16** | Check-in & Check-out Tamu | 4 | 4 | 8 | `03-admin-operations.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **SF-17** | Laporan Pendapatan Bulanan | 2 | 1 | 3 | `03-admin-operations.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **TOTAL** | **Seluruh Fitur (SF-1 s.d. SF-17)** | **47** | **28** | **75** | **100% Lulus (`PASS`)** |

---

## 2. Rincian Skenario & Langkah-Langkah Pengetesan per Fitur

### SF-1: Registrasi Akun Tamu (1 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF01-P01** | Positif | Registrasi akun tamu baru berhasil | 1. Buka `/register` (atau kirim `POST /api/auth/register`).<br>2. Isi nama lengkap, email baru, password ≥ 8 karakter, dan nomor telepon.<br>3. Klik tombol Daftar / kirim request. | `name: "Tamu Baru"`, `email: "tamubaru@example.com"`, `password: "password123"`, `phone: "081234567899"` | Status `201 Created`, `success: true`, akun tersimpan dengan `role: "Guest"`. | `01-auth-public.test.ts` |
| **TC-SF01-N01** | Negatif | Registrasi dengan email yang sudah terdaftar ditolak | 1. Buka `/register` (atau kirim `POST /api/auth/register`).<br>2. Masukkan email yang sudah ada di database (`guest@example.com`).<br>3. Klik Daftar / kirim request. | `email: "guest@example.com"` | Status `409 Conflict`, `success: false`, pendaftaran ditolak. | `01-auth-public.test.ts` |
| **TC-SF01-N02** | Negatif | Registrasi dengan input tidak valid ditolak | 1. Buka `/register` (atau kirim `POST /api/auth/register`).<br>2. Kosongkan nama, isi format email salah, password < 8 karakter, dan telepon non-digit.<br>3. Klik Daftar / kirim request. | `name: ""`, `email: "bukan-email"`, `password: "123"`, `phone: "abc"` | Status `422 Unprocessable Entity`, `success: false`, detail error validasi dikembalikan. | `01-auth-public.test.ts` |

---

### SF-2: Login (Tamu & Admin) + Redirect Booking (3 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF02-P01** | Positif | Login akun Tamu valid | 1. Buka halaman `/login` (atau `POST /api/auth/login`).<br>2. Masukkan email dan password Tamu.<br>3. Klik tombol `Login`. | `guest@example.com` / `guest123` | Status `200 OK`, token JWT & `user.role === "Guest"` diterima, Tamu diarahkan ke `/` (atau `redirect`). | `01-auth-public.test.ts` |
| **TC-SF02-P02** | Positif | Login akun Admin valid | 1. Buka halaman `/login`.<br>2. Masukkan email dan password Admin pada input `#email` dan `#password`.<br>3. Klik tombol `Login`. | `admin@homestay.com` / `admin123` | Status `200 OK`, `user.role === "Admin"`, browser diarahkan ke `/admin`. | `01-auth-public.test.ts`, `03-admin-rbac-and-pages.spec.ts` |
| **TC-SF02-P03** | Positif | Login dari parameter `redirect` kembali ke halaman booking | 1. Buka `/login?redirect=%2Fbooking%2F...` setelah diarahkan dari detail kamar.<br>2. Masukkan email dan password Tamu.<br>3. Klik tombol `Login`. | `guest@example.com` / `guest123` | Browser otomatis diarahkan ke `/booking/:roomId` dengan query `check_in` dan `check_out` tetap utuh. | `02-auth-booking-cancel.spec.ts` |
| **TC-SF02-N01** | Negatif | API login menolak password salah | 1. Kirim `POST /api/auth/login` dengan email terdaftar dan password salah. | `guest@example.com` / `wrong-password` | Status `401 Unauthorized`, `success: false`, token tidak diberikan. | `01-auth-public.test.ts` |
| **TC-SF02-N02** | Negatif | Halaman `/login` menampilkan pesan error saat sandi salah | 1. Buka `/login`.<br>2. Isi `#email` dengan `guest@example.com` dan `#password` dengan `salah-password`.<br>3. Klik tombol `Login`. | `guest@example.com` / `salah-password` | Pesan `"Email atau password salah"` tampil di UI dan pengguna tetap di `/login`. | `02-auth-booking-cancel.spec.ts` |

---

### SF-3: Landing Page Publik, Health Check & About Us (4 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF03-P01** | Positif | Health check API backend aktif | 1. Kirim request `GET /health`. | - | Status `200 OK`, JSON `{"status":"ok"}`. | `01-auth-public.test.ts` |
| **TC-SF03-P02** | Positif | Endpoint kamar unggulan & fasilitas terbuka tanpa login | 1. Kirim `GET /api/rooms?featured=true` dan `GET /api/facilities` tanpa header `Authorization`. | - | Keduanya mengembalikan `200 OK` beserta daftar kamar `Available` dan daftar fasilitas. | `01-auth-public.test.ts` |
| **TC-SF03-P03** | Positif | Landing page `/` tampil penuh & responsif tanpa login | 1. Buka `/` pada viewport desktop (1280×800) dan mobile (Pixel 7) tanpa login.<br>2. Periksa heading Hero, bagian `"Kamar Unggulan"`, console error, dan lebar dokumen. | - | Heading utama & daftar kamar tampil, tidak ada pesan `"Gagal memuat data kamar"`, zero console/page error, zero horizontal overflow. | `01-public-and-about.spec.ts` |
| **TC-SF03-P04** | Positif | Halaman publik About Us (`/about`) tampil via Navbar | 1. Buka `/`.<br>2. Di mobile klik tombol `"Buka menu"`, lalu klik tautan `"Tentang Kami"`.<br>3. Periksa isi halaman `/about` dan responsivitas layar. | - | URL berpindah ke `/about`, info jam check-in (`13:00 WIB`) & check-out (`11:00 – 12:00 WIB`) tampil jelas tanpa overflow. | `01-public-and-about.spec.ts` |
| **TC-SF03-N01** | Negatif | Kamar berstatus `Maintenance` tidak tampil ke publik | 1. Pastikan ada kamar berstatus `Maintenance` di DB.<br>2. Panggil `GET /api/rooms?featured=true`.<br>3. Cek daftar ID kamar pada response. | Kamar `Maintenance Room` | Kamar `Maintenance` tidak muncul di daftar kamar publik. | `01-auth-public.test.ts` |

---

### SF-4: Pencarian & Ketersediaan Kamar (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF04-P01** | Positif | Filter ketersediaan API berdasarkan tanggal & kapasitas tamu | 1. Kirim `GET /api/rooms/available?check_in=...&check_out=...&guests=3&rooms=1` dengan tanggal mendatang. | `guests=3`, `rooms=1` | Status `200 OK`; kamar berkapasitas 2 tersaring keluar, kamar berkapasitas 4 tampil. | `01-auth-public.test.ts` |
| **TC-SF04-P02** | Positif | Pengunjung mencari kamar lewat form `/rooms` tanpa login | 1. Buka `/rooms`.<br>2. Isi input tanggal `Check-in` (+14 hari) dan `Check-out` (+16 hari).<br>3. Klik tombol `"Cek Ketersediaan"`. | Tanggal H+14 s.d. H+16 | Daftar kamar tersedia tampil dan dapat diklik menuju halaman detail kamar. | `01-public-and-about.spec.ts` |
| **TC-SF04-N01** | Negatif | Pencarian dengan tanggal check-in di masa lampau ditolak | 1. Kirim `GET /api/rooms/available` dengan `check_in` 5 hari lalu. | `check_in = H-5` | Status `400 Bad Request` dengan pesan error tanggal check-in. | `01-auth-public.test.ts` |
| **TC-SF04-N02** | Negatif | Pencarian dengan `check_out <= check_in` ditolak | 1. Kirim `GET /api/rooms/available` dengan tanggal `check_out` lebih kecil dari `check_in`. | `check_in = H+4`, `check_out = H+3` | Status `400 Bad Request` dengan pesan error rentang tanggal. | `01-auth-public.test.ts` |

---

### SF-5: Katalog, Detail Kamar & Kalender (2 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF05-P01** | Positif | Detail kamar dan kalender ketersediaan tampil via API | 1. Kirim `GET /api/rooms/:id`.<br>2. Kirim `GET /api/rooms/:id/availability?month=YYYY-MM`. | `standardId`, bulan berjalan | Keduanya `200 OK`, mengembalikan nama kamar, `totalUnits`, fasilitas, dan peta ketersediaan bulanan. | `01-auth-public.test.ts` |
| **TC-SF05-P02** | Positif | Pengunjung membuka detail kamar di UI tanpa login | 1. Dari `/rooms`, klik kartu kamar pertama (`a[href^="/rooms/"]`).<br>2. Periksa halaman `/rooms/:id`. | - | Halaman detail terbuka dan menampilkan tombol `"Pesan Kamar (Login Diperlukan)"`. | `01-public-and-about.spec.ts` |
| **TC-SF05-N01** | Negatif | Akses detail kamar berstatus `Maintenance` ditolak | 1. Kirim `GET /api/rooms/:id` menggunakan ID kamar berstatus `Maintenance`. | `maintenanceId` | Status `404 Not Found`. | `01-auth-public.test.ts` |

---

### SF-6: Pemesanan Kamar, Login Gate & Anti-Bentrok (`BR-07`, `BR-19`) (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF06-P01** | Positif | Tamu login membuat reservasi baru via API | 1. Login sebagai Tamu untuk mendapat token.<br>2. Kirim `POST /api/reservations` dengan `room_id`, tanggal valid, `guest_count`, `room_count`. | Standard Cozy Room, 2 malam (H+20..H+22) | Status `201 Created`, `status: "Pending"`, `totalPrice: 700000`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF06-P02** | Positif | Alur UI lengkap: pilih tanggal → login gate → konfirmasi booking | 1. Buka `/rooms`, pilih kamar pertama.<br>2. Isi tanggal Check-in (H+35) & Check-out (H+37).<br>3. Klik `"Pesan Kamar (Login Diperlukan)"`.<br>4. Login sebagai Tamu di `/login?redirect=...`.<br>5. Di `/booking/:id`, klik `"Konfirmasi & Lanjutkan Pembayaran"`. | `guest@example.com` / `guest123`, H+35..H+37 | Diarahkan kembali ke `/booking/:id`, lalu setelah konfirmasi masuk ke `/payment/:id` dengan tombol `"Bayar Sekarang via Midtrans"`. | `02-auth-booking-cancel.spec.ts` |
| **TC-SF06-N01** | Negatif | Membuat reservasi tanpa token login ditolak | 1. Kirim `POST /api/reservations` tanpa header `Authorization`. | Payload booking valid | Status `401 Unauthorized`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF06-N02** | Negatif | Dua pemesanan bersamaan untuk 1 unit tersisa dicegah (`BR-07`) | 1. Gunakan kamar tipe Suite dengan 1 unit fisik (`301`).<br>2. Kirim 2 request `POST /api/reservations` secara paralel (`Promise.all`) dari Guest 1 dan Guest 2 pada tanggal yang sama (H+15..H+17). | `suiteId` (1 unit), H+15..H+17 | Tepat 1 request berhasil (`201 Created`) dan 1 request ditolak (`409 Conflict`). | `02-booking-payment-invoice.test.ts` |

---

### SF-7: Pembayaran Daring, Webhook, Pembatalan & Auto-Expire (6 Positif, 3 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF07-P01** | Positif | Pembuatan dan reuse transaksi Snap Midtrans | 1. Kirim `POST /api/reservations/:id/pay` (1x).<br>2. Kirim ulang `POST /api/reservations/:id/pay` pada reservasi `Pending` yang sama. | Reservasi `Pending` | Panggilan ke-1: `200`, `reused: false`, `snapToken` tercipta.<br>Panggilan ke-2: `200`, `reused: true`, token yang sama dipakai ulang (hanya 1x call Midtrans). | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P02** | Positif | Webhook `settlement` valid mengonfirmasi reservasi | 1. Hitung signature SHA-512 (`order_id + status_code + gross_amount + server_key`).<br>2. Kirim `POST /api/payments/webhook` dengan `transaction_status: "settlement"`. | `gross_amount: "700000.00"`, `status_code: "200"` | Status `200 OK`, `reservationStatus: "Confirmed"`, `paymentStatus: "Settlement"`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P03** | Positif | Pembatalan manual oleh pemilik melepas unit kamar | 1. Guest 1 memesan Suite (`Pending`).<br>2. Guest 1 mengirim `POST /api/reservations/:id/cancel`.<br>3. Guest 2 memesan Suite pada tanggal yang sama. | `suiteId`, H+25..H+27 | Pembatalan sukses (`200`, `status: "Cancelled"`), dan unit langsung bebas untuk dipesan Guest 2 (`201`). | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P04** | Positif | Pembatalan pesanan melalui modal UI halaman `/payment/:id` | 1. Dari halaman `/payment/:id` berstatus `Pending`, klik `"Batalkan Pesanan Ini"`.<br>2. Pada modal konfirmasi, klik `"Ya, Batalkan Pesanan"`. | Reservasi `Pending` dari `TC-SF06-P02` | Status berubah `Cancelled` dan tombol `"Pesan Ulang Kamar Ini"` tampil di halaman. | `02-auth-booking-cancel.spec.ts` |
| **TC-SF07-P05** | Positif | Webhook `expire` membatalkan reservasi & melepas unit | 1. Guest 2 membuat reservasi `Pending`.<br>2. Kirim `POST /api/payments/webhook` dengan signature valid dan `transaction_status: "expire"`. | `transaction_status: "expire"` | Status `200 OK`, `reservationStatus: "Cancelled"`, `paymentStatus: "Expire"`, unit kembali tersedia. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-P06** | Positif | Auto-expire job membatalkan pesanan `Pending` > 60 menit (`BR-08`) | 1. Buat reservasi `Pending` baru.<br>2. Mundurkan `createdAt` 90 menit ke belakang di DB uji.<br>3. Jalankan `expireOverdueReservations()`. | `createdAt = now - 90m` | Job mengembalikan `expiredCount >= 1`; di DB reservasi berubah `Cancelled` dan payment menjadi `Expire`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-N01** | Negatif | Webhook dengan signature tidak valid ditolak (`BR-09`) | 1. Kirim `POST /api/payments/webhook` dengan `signature_key: "invalid-signature"`. | `signature_key: "invalid-signature"` | Status `401 Unauthorized`, status reservasi tidak berubah. | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-N02** | Negatif | Webhook dengan `gross_amount` tidak cocok ditolak | 1. Hitung signature valid untuk nominal salah (`100000.00`).<br>2. Kirim ke `POST /api/payments/webhook` untuk tagihan `700000.00`. | `gross_amount: "100000.00"` | Status `400 Bad Request` (`AMOUNT_MISMATCH`). | `02-booking-payment-invoice.test.ts` |
| **TC-SF07-N03** | Negatif | Tamu lain dilarang membatalkan reservasi bukan miliknya | 1. Gunakan token Guest 2.<br>2. Kirim `POST /api/reservations/:id/cancel` untuk reservasi milik Guest 1. | Token `guest2` | Status `403 Forbidden`. | `02-booking-payment-invoice.test.ts` |

---

### SF-8: Riwayat Reservasi & Tiket Check-in Digital (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF08-P01** | Positif | Riwayat & detail reservasi lunas menampilkan `bookingCode` & nomor unit | 1. Setelah status `Confirmed`, kirim `GET /api/reservations/:id`.<br>2. Kirim `GET /api/reservations/me`. | Token `guest1` | Keduanya `200 OK`; detail menampilkan `bookingCode` asli dan array `units` terisi; `/me` memuat ID reservasi tersebut. | `02-booking-payment-invoice.test.ts` |
| **TC-SF08-P02** | Positif | Tamu membuka halaman Riwayat Reservasi (`/reservations`) di browser | 1. Dalam keadaan login Tamu, buka `/reservations`. | Sesi login `guest@example.com` | URL `/reservations` tampil normal dan memuat daftar pesanan tamu. | `02-auth-booking-cancel.spec.ts` |
| **TC-SF08-N01** | Negatif | `bookingCode` disembunyikan selama status masih `Pending` | 1. Periksa response JSON `POST /api/reservations` saat reservasi baru dibuat (`Pending`). | Reservasi `Pending` | Field `data.bookingCode` bernilai `null`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF08-N02** | Negatif | Tamu lain dilarang melihat detail reservasi bukan miliknya (`BR-15`) | 1. Gunakan token Guest 2.<br>2. Kirim `GET /api/reservations/:id` menggunakan ID reservasi milik Guest 1. | Token `guest2` | Status `403 Forbidden`. | `02-booking-payment-invoice.test.ts` |

---

### SF-9: Unduh Invoice PDF (1 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF09-P01** | Positif | Unduh invoice PDF setelah pembayaran `Settlement` | 1. Pastikan reservasi berstatus `Confirmed`/`Settlement`.<br>2. Kirim `GET /api/reservations/:id/invoice` dengan token pemilik. | Token `guest1`, reservasi lunas | Status `200 OK`, header `Content-Type: application/pdf`, body buffer diawali signature `%PDF`. | `02-booking-payment-invoice.test.ts` |
| **TC-SF09-N01** | Negatif | Unduh invoice ditolak jika pembayaran belum lunas | 1. Kirim `GET /api/reservations/:id/invoice` saat reservasi masih berstatus `Pending`. | Reservasi `Pending` | Status `400 Bad Request` (`INVOICE_NOT_AVAILABLE`). | `02-booking-payment-invoice.test.ts` |

---

### SF-10: Profil (`/me`) & Logout (3 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF10-P01** | Positif | Mengambil data profil pengguna login (`/api/auth/me`) | 1. Kirim `GET /api/auth/me` dengan header `Authorization: Bearer <token>`. | Token `guest1` | Status `200 OK`, mengembalikan email & data profil `guest1`. | `01-auth-public.test.ts` |
| **TC-SF10-P02** | Positif | Logout via endpoint API `/api/auth/logout` | 1. Kirim `POST /api/auth/logout` dengan header `Authorization: Bearer <token>`. | Token `guest1` | Status `200 OK`. | `01-auth-public.test.ts` |
| **TC-SF10-P03** | Positif | Logout melalui tombol `"Keluar"` di Navbar UI | 1. Dalam keadaan login, buka menu mobile (jika viewport mobile) lalu klik tombol `"Keluar"`. | Sesi `guest@example.com` | Sesi berakhir dan browser diarahkan ke halaman utama `/`. | `02-auth-booking-cancel.spec.ts` |
| **TC-SF10-N01** | Negatif | Akses `/api/auth/me` tanpa token ditolak | 1. Kirim `GET /api/auth/me` tanpa header `Authorization`. | - | Status `401 Unauthorized`. | `01-auth-public.test.ts` |
| **TC-SF10-N02** | Negatif | Akses `/api/auth/me` dengan token tidak valid ditolak | 1. Kirim `GET /api/auth/me` dengan `Bearer invalid.jwt.token`. | `invalid.jwt.token` | Status `403 Forbidden`. | `01-auth-public.test.ts` |

---

### SF-11: Dashboard Admin & RBAC (2 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF11-P01** | Positif | Dashboard Admin API mengembalikan okupansi & pendapatan | 1. Login Admin, lalu setelah ada tamu `Checked-in` panggil `GET /api/admin/dashboard`. | Token `admin` | Status `200 OK`, `data.rooms.occupiedUnitsNow >= 1`, `data.revenue.monthlyTotal >= 350000`. | `03-admin-operations.test.ts` |
| **TC-SF11-P02** | Positif | Admin membuka halaman `/admin` di browser | 1. Login di `/login` sebagai `admin@homestay.com`.<br>2. Verifikasi halaman `/admin`. | `admin@homestay.com` / `admin123` | URL `/admin`, heading `<h1>` tampil, zero console/page error. | `03-admin-rbac-and-pages.spec.ts` |
| **TC-SF11-N01** | Negatif | Tamu (`Guest`) ditolak mengakses seluruh endpoint `/api/admin/*` | 1. Login sebagai `Guest`.<br>2. Panggil `GET /api/admin/dashboard`, `/rooms`, `/facilities`, `/reservations`, dan `/reports/monthly`. | Token `guest1` | Seluruh endpoint mengembalikan `403 Forbidden`. | `03-admin-operations.test.ts` |
| **TC-SF11-N02** | Negatif | Tamu (`Guest`) yang membuka URL `/admin` langsung dialihkan | 1. Login sebagai `Guest` di `/login`.<br>2. Akses langsung URL `/admin` pada address bar. | `guest@example.com` | Browser mengalihkan pengguna keluar dari `/admin` (tidak tetap di `/admin`). | `03-admin-rbac-and-pages.spec.ts` |

---

### SF-12: CRUD Kamar, Unit & Soft Delete (`Admin`) (4 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF12-P01** | Positif | Admin membuat tipe kamar baru beserta unit awalnya | 1. Kirim `POST /api/admin/rooms` dengan token Admin, isi nama, harga, kapasitas, `totalUnits: 2`, `unitPrefix`, dan `facilityIds`. | `"Garden Bungalow"`, `600000`, `totalUnits: 2` | Status `201 Created`, `totalUnits: 2` terbentuk otomatis. | `03-admin-operations.test.ts` |
| **TC-SF12-P02** | Positif | Admin menambah unit kamar fisik ke tipe kamar | 1. Kirim `POST /api/admin/rooms/:id/units` dengan `unitNumber: "403"`. | `unitNumber: "403"` | Status `201 Created`, unit `403` bertambah. | `03-admin-operations.test.ts` |
| **TC-SF12-P03** | Positif | Soft delete kamar tanpa reservasi aktif berhasil & tersembunyi | 1. Pastikan tidak ada reservasi aktif pada kamar uji.<br>2. Kirim `DELETE /api/admin/rooms/:id`.<br>3. Panggil `GET /api/rooms`. | `roomId` tanpa reservasi aktif | Status `200 OK`; kamar tidak lagi muncul di `GET /api/rooms`. | `03-admin-operations.test.ts` |
| **TC-SF12-P04** | Positif | Halaman Kelola Kamar (`/admin/rooms`) tampil normal di browser | 1. Dalam sesi Admin, buka `/admin/rooms`. | Sesi `admin@homestay.com` | Halaman tampil lengkap (`<main>` visible) tanpa console/page error. | `03-admin-rbac-and-pages.spec.ts` |
| **TC-SF12-N01** | Negatif | Hapus kamar yang masih memiliki reservasi aktif ditolak | 1. Buat reservasi `Pending` untuk kamar uji.<br>2. Kirim `DELETE /api/admin/rooms/:id` dengan token Admin. | `roomId` dengan reservasi `Pending` | Status `409 Conflict`, kamar tidak terhapus. | `03-admin-operations.test.ts` |

---

### SF-13: CRUD Fasilitas (`Admin`) (4 Positif, 2 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF13-P01** | Positif | Admin menambah fasilitas baru | 1. Kirim `POST /api/admin/facilities` dengan nama & icon valid. | `name: "Sarapan Pagi"`, `icon: "coffee"` | Status `201 Created`. | `03-admin-operations.test.ts` |
| **TC-SF13-P02** | Positif | Admin mengubah data fasilitas | 1. Kirim `PUT /api/admin/facilities/:id` dengan nama baru. | `name: "Sarapan Gratis"` | Status `200 OK`, nama fasilitas berubah. | `03-admin-operations.test.ts` |
| **TC-SF13-P03** | Positif | Admin menghapus fasilitas | 1. Kirim `DELETE /api/admin/facilities/:id`. | ID fasilitas baru | Status `200 OK`. | `03-admin-operations.test.ts` |
| **TC-SF13-P04** | Positif | Halaman Kelola Fasilitas (`/admin/facilities`) tampil normal di browser | 1. Dalam sesi Admin, buka `/admin/facilities`. | Sesi `admin@homestay.com` | Halaman tampil normal tanpa console/page error. | `03-admin-rbac-and-pages.spec.ts` |
| **TC-SF13-N01** | Negatif | Tambah fasilitas dengan nama kosong ditolak | 1. Kirim `POST /api/admin/facilities` dengan `name: ""`. | `name: ""` | Status `422 Unprocessable Entity`. | `03-admin-operations.test.ts` |
| **TC-SF13-N02** | Negatif | Tambah fasilitas dengan nama duplikat ditolak | 1. Kirim `POST /api/admin/facilities` dengan nama yang sudah ada (`AC`). | `name: "AC"` | Status `409 Conflict`. | `03-admin-operations.test.ts` |

---

### SF-14: Galeri Foto Kamar (`Admin`) (3 Positif, 0 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF14-P01** | Positif | Admin mengunggah foto kamar berformat PNG | 1. Kirim `POST /api/admin/rooms/:id/images` (`multipart/form-data`, field `images`) berisi file PNG. | Buffer PNG 1×1 (`image/png`) | Status `201 Created`, 1 data gambar baru dikembalikan. | `03-admin-operations.test.ts` |
| **TC-SF14-P02** | Positif | Admin menetapkan foto sebagai gambar utama | 1. Kirim `PATCH /api/admin/images/:id/primary` dengan token Admin. | `imageId` hasil upload | Status `200 OK`. | `03-admin-operations.test.ts` |
| **TC-SF14-P03** | Positif | Admin menghapus foto kamar | 1. Kirim `DELETE /api/admin/images/:id` dengan token Admin. | `imageId` hasil upload | Status `200 OK`. | `03-admin-operations.test.ts` |

*(Catatan: Untuk skenario negatif upload file non-gambar/kosong telah memiliki validasi di `multer.config.ts` & `room.controller.ts`, namun belum ditulis sebagai blok test otomatis di suite Jest saat ini.)*

---

### SF-15: Monitoring Reservasi Admin (2 Positif, 0 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF15-P01** | Positif | Admin memfilter daftar reservasi berdasarkan status | 1. Kirim `GET /api/admin/reservations?status=Completed` dengan token Admin. | `status=Completed` | Status `200 OK`, daftar `items` berisi reservasi berstatus `Completed`. | `03-admin-operations.test.ts` |
| **TC-SF15-P02** | Positif | Halaman Reservasi Masuk (`/admin/reservations`) tampil normal | 1. Dalam sesi Admin, buka `/admin/reservations`. | Sesi `admin@homestay.com` | Halaman tampil normal tanpa console/page error. | `03-admin-rbac-and-pages.spec.ts` |

*(Catatan: Skenario negatif akses halaman/API oleh non-Admin tercakup pada `TC-SF11-N01` dan `TC-SF11-N02`.)*

---

### SF-16: Check-in & Check-out Tamu (`Admin`, `BR-10`, `BR-11`) (4 Positif, 4 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF16-P01** | Positif | Lookup kode booking valid untuk verifikasi Check-in | 1. Kirim `GET /api/admin/checkin/lookup?code=<bookingCode>` untuk reservasi `Confirmed` bertanggal hari ini. | `bookingCode` valid hari ini | Status `200 OK`, `eligibility.canCheckIn === true`. | `03-admin-operations.test.ts` |
| **TC-SF16-P02** | Positif | Admin memproses Check-in tamu (`Confirmed` → `Checked-in`) | 1. Kirim `POST /api/admin/reservations/:id/check-in` dengan token Admin untuk reservasi `Confirmed` hari ini. | `todayResId` (`Confirmed`) | Status `200 OK`, `reservation.status === "Checked-in"`. | `03-admin-operations.test.ts` |
| **TC-SF16-P03** | Positif | Admin memproses Check-out tamu (`Checked-in` → `Completed`) | 1. Kirim `POST /api/admin/reservations/:id/check-out` setelah tamu berstatus `Checked-in`. | `todayResId` (`Checked-in`) | Status `200 OK`, `reservation.status === "Completed"`. | `03-admin-operations.test.ts` |
| **TC-SF16-P04** | Positif | Halaman Check-in & Check-out (`/admin/checkin`) tampil normal | 1. Dalam sesi Admin, buka `/admin/checkin`. | Sesi `admin@homestay.com` | Halaman tampil normal tanpa console/page error. | `03-admin-rbac-and-pages.spec.ts` |
| **TC-SF16-N01** | Negatif | Check-in reservasi yang belum lunas (`Pending`) ditolak | 1. Kirim `POST /api/admin/reservations/:id/check-in` untuk reservasi berstatus `Pending`. | `todayResId` (`Pending`) | Status `400 Bad Request`. | `03-admin-operations.test.ts` |
| **TC-SF16-N02** | Negatif | Check-in sebelum tanggal jadwal (`BR-10`) ditolak | 1. Buat & lunasi reservasi untuk tanggal H+4.<br>2. Kirim `POST /api/admin/reservations/:id/check-in` pada hari ini. | `futureResId` (H+4) | Status `400 Bad Request` (`CHECKIN_DATE_TOO_EARLY`). | `03-admin-operations.test.ts` |
| **TC-SF16-N03** | Negatif | Lookup kode booking tidak ditemukan ditolak | 1. Kirim `GET /api/admin/checkin/lookup?code=HSR-NOTFOUND-999`. | `HSR-NOTFOUND-999` | Status `404 Not Found`. | `03-admin-operations.test.ts` |
| **TC-SF16-N04** | Negatif | Check-out sebelum tamu melakukan Check-in ditolak (`BR-11`) | 1. Kirim `POST /api/admin/reservations/:id/check-out` saat status masih `Confirmed` (belum Check-in). | `todayResId` (`Confirmed`) | Status `400 Bad Request`. | `03-admin-operations.test.ts` |

---

### SF-17: Laporan Pendapatan Bulanan (`Admin`, `BR-16`) (2 Positif, 1 Negatif)

| ID | Jenis | Skenario | Langkah-Langkah Pengetesan | Data Uji | Hasil yang Diharapkan | Ref. Test |
| --- | --- | --- | --- | --- | --- | --- |
| **TC-SF17-P01** | Positif | Mengambil rekap laporan pendapatan bulan berjalan | 1. Kirim `GET /api/admin/reports/monthly?month=<bulan>&year=<tahun>` dengan token Admin. | Bulan & tahun hari ini | Status `200 OK`, `summary.totalRevenue >= 350000` sesuai transaksi `Settlement`. | `03-admin-operations.test.ts` |
| **TC-SF17-P02** | Positif | Halaman Laporan Pendapatan (`/admin/reports`) & kontrol ekspor tampil | 1. Dalam sesi Admin, buka `/admin/reports`.<br>2. Periksa tampilan ringkasan serta tombol `"Cetak"` dan `"Ekspor CSV"`. | Sesi `admin@homestay.com` | Halaman tampil normal, tombol `"Cetak"` dan `"Ekspor CSV"` terlihat aktif. | `03-admin-rbac-and-pages.spec.ts` |
| **TC-SF17-N01** | Negatif | Parameter bulan laporan di luar rentang valid (`1–12`) ditolak | 1. Kirim `GET /api/admin/reports/monthly?month=13&year=2026` dengan token Admin. | `month=13`, `year=2026` | Status `400 Bad Request` (`INVALID_REPORT_PERIOD`). | `03-admin-operations.test.ts` |
