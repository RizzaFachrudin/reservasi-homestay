# Bukti Pengujian Otomatis Cypress — Homestay

Waktu mulai (WIB): Selasa, 15 Desember 2026 pukul 11.32.05 WIB.
Waktu mulai: 2026-12-15T04:32:05.338Z (UTC).
Browser: chrome 158.0.8127.109. Cypress: 16.5.1.

Total: **72**; lulus: **71**; gagal: **1**; pending: **0**; dilewati: **0**.
Durasi pengujian: 150.2 detik. Jumlah spec: 20.
Jumlah screenshot PNG tersimpan: 20 (SUMMARY saja).

Hanya SUMMARY.png pada setiap folder spec yang dipertahankan. Screenshot per skenario telah dihapus sesuai permintaan.
Status resmi dan jumlah hasil tetap mengacu pada hasil eksekusi di results.json. SUMMARY diambil dalam hook after; indikator test terakhir di runner masih dapat terlihat berjalan. Gunakan index.html untuk rekap hasil final.
Skenario settlement pembayaran menggunakan webhook sandbox melalui helper pengujian; hasil ini tidak membuktikan transaksi uang nyata atau alur lengkap antarmuka Midtrans.

## Rekap per spec

| Spec | Total | Lulus | Gagal | Pending | Dilewati |
| --- | ---: | ---: | ---: | ---: | ---: |
| cypress\e2e\api\api-01-auth-and-public.cy.js | 12 | 12 | 0 | 0 | 0 |
| cypress\e2e\api\api-02-booking-payment-invoice.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\api\api-03-admin-operations.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-01-register.cy.js | 3 | 3 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-02-login.cy.js | 5 | 5 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-03-landing-and-about.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-04-search.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-05-room-detail.cy.js | 3 | 3 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-06-booking.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-07-payment.cy.js | 3 | 3 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-08-reservations-ticket.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-09-invoice.cy.js | 2 | 2 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-10-logout.cy.js | 2 | 2 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-11-admin-dashboard-rbac.cy.js | 3 | 3 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-12-admin-rooms.cy.js | 3 | 3 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-13-admin-facilities.cy.js | 2 | 2 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-14-admin-gallery.cy.js | 2 | 2 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-15-admin-reservations.cy.js | 2 | 2 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-16-admin-checkin.cy.js | 4 | 4 | 0 | 0 | 0 |
| cypress\e2e\ui\sf-17-admin-reports.cy.js | 2 | 1 | 1 | 0 | 0 |

## Screenshot dan skenario

### api-01-auth-and-public.cy.js

[Screenshot rekap spec](screenshots/api/api-01-auth-and-public.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > [Positif] GET /health mengembalikan status ok (200) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-01: Registrasi Akun Tamu (API) > [Positif] POST /api/auth/register membuat akun Guest baru (201) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-01: Registrasi Akun Tamu (API) > [Negatif] POST /api/auth/register menolak email duplikat (409) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-01: Registrasi Akun Tamu (API) > [Negatif] POST /api/auth/register menolak payload tidak valid (422) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-02 & SF-10: Login, /me & Logout (API) > [Positif] POST /api/auth/login berhasil untuk Guest dan Admin (200) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-02 & SF-10: Login, /me & Logout (API) > [Negatif] POST /api/auth/login menolak password salah (401) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-02 & SF-10: Login, /me & Logout (API) > [Positif] GET /api/auth/me dan POST /api/auth/logout berhasil dengan token valid (200) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-02 & SF-10: Login, /me & Logout (API) > [Negatif] GET /api/auth/me menolak akses tanpa token (401) dan token rusak (403) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-03, SF-04, SF-05: Katalog, Pencarian & Detail Kamar Publik (API) > [Positif & Negatif] GET /api/rooms?featured=true dan /api/facilities terbuka tanpa login serta menyembunyikan kamar Maintenance | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-03, SF-04, SF-05: Katalog, Pencarian & Detail Kamar Publik (API) > [Positif] GET /api/rooms/available memfilter berdasarkan tanggal dan kapasitas tamu (200) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-03, SF-04, SF-05: Katalog, Pencarian & Detail Kamar Publik (API) > [Negatif] GET /api/rooms/available menolak tanggal lampau dan check_out <= check_in (400) | passed | Dihapus; lihat rekap spec |
| API SF-01..SF-05 & SF-10: Auth & Public Endpoints > SF-03, SF-04, SF-05: Katalog, Pencarian & Detail Kamar Publik (API) > [Positif & Negatif] GET /api/rooms/:id & /availability mengembalikan 200 untuk kamar Available dan 404 untuk Maintenance | passed | Dihapus; lihat rekap spec |

### api-02-booking-payment-invoice.cy.js

[Screenshot rekap spec](screenshots/api/api-02-booking-payment-invoice.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| API SF-06..SF-09: Booking, Concurrency Lock, Webhook, Cancel & PDF Invoice > [Negatif] POST /api/reservations menolak request tanpa token login (401) | passed | Dihapus; lihat rekap spec |
| API SF-06..SF-09: Booking, Concurrency Lock, Webhook, Cancel & PDF Invoice > [Negatif] Anti-bentrok (BR-07): 2 request booking paralel untuk 1 unit tersisa -> 1 sukses (201) & 1 ditolak (409) | passed | Dihapus; lihat rekap spec |
| API SF-06..SF-09: Booking, Concurrency Lock, Webhook, Cancel & PDF Invoice > [Positif & Negatif] Alur lengkap Booking -> Masking bookingCode -> Webhook (invalid 401, mismatch 400, settlement 200) -> Detail/Me (403 lain) -> Invoice PDF (400 sebelum bayar, 200 sesudah) | passed | Dihapus; lihat rekap spec |
| API SF-06..SF-09: Booking, Concurrency Lock, Webhook, Cancel & PDF Invoice > [Positif & Negatif] Pembatalan manual & webhook expire melepas unit kamar, serta menolak pembatalan oleh pengguna lain (403) | passed | Dihapus; lihat rekap spec |

### api-03-admin-operations.cy.js

[Screenshot rekap spec](screenshots/api/api-03-admin-operations.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| API SF-11..SF-17: Admin RBAC, CRUD, Gallery, Check-in/out & Reports > [Negatif] Guest ditolak mengakses seluruh endpoint /api/admin/* (403) | passed | Dihapus; lihat rekap spec |
| API SF-11..SF-17: Admin RBAC, CRUD, Gallery, Check-in/out & Reports > [Positif & Negatif] SF-13: CRUD Fasilitas (201, 200) serta penolakan nama kosong (422) & duplikat (409) | passed | Dihapus; lihat rekap spec |
| API SF-11..SF-17: Admin RBAC, CRUD, Gallery, Check-in/out & Reports > [Positif & Negatif] SF-12 & SF-14: CRUD Kamar, Unit, Upload Galeri (201/200/400), Blok Hapus Aktif (409) & Soft Delete (200) | passed | Dihapus; lihat rekap spec |
| API SF-11..SF-17: Admin RBAC, CRUD, Gallery, Check-in/out & Reports > [Positif & Negatif] SF-11, SF-15, SF-16, SF-17: Check-in/Check-out (BR-10/11), Monitoring, Dashboard & Laporan Bulanan | passed | Dihapus; lihat rekap spec |

### sf-01-register.cy.js

[Screenshot rekap spec](screenshots/ui/sf-01-register.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-01: Registrasi Akun Tamu > [Positif] registrasi akun tamu baru berhasil lalu diarahkan ke beranda | passed | Dihapus; lihat rekap spec |
| UI SF-01: Registrasi Akun Tamu > [Negatif] registrasi dengan email duplikat ditolak | passed | Dihapus; lihat rekap spec |
| UI SF-01: Registrasi Akun Tamu > [Negatif] registrasi dengan password kurang dari 8 karakter ditolak | passed | Dihapus; lihat rekap spec |

### sf-02-login.cy.js

[Screenshot rekap spec](screenshots/ui/sf-02-login.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-02: Login (Tamu & Admin) dan Redirect > [Positif] login sebagai Tamu mengarahkan ke landing page | passed | Dihapus; lihat rekap spec |
| UI SF-02: Login (Tamu & Admin) dan Redirect > [Positif] login sebagai Admin mengarahkan ke Dashboard Admin | passed | Dihapus; lihat rekap spec |
| UI SF-02: Login (Tamu & Admin) dan Redirect > [Positif] login dengan parameter redirect mengarahkan kembali ke halaman tujuan | passed | Dihapus; lihat rekap spec |
| UI SF-02: Login (Tamu & Admin) dan Redirect > [Negatif] login dengan password salah menampilkan pesan error | passed | Dihapus; lihat rekap spec |
| UI SF-02: Login (Tamu & Admin) dan Redirect > [Negatif] open redirect eksternal tidak valid diabaikan demi keamanan (BR-19) | passed | Dihapus; lihat rekap spec |

### sf-03-landing-and-about.cy.js

[Screenshot rekap spec](screenshots/ui/sf-03-landing-and-about.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-03: Landing Page Publik, Navbar, Mobile & About Us > [Positif] landing page publik tampil lengkap tanpa login dan responsif di desktop & mobile | passed | Dihapus; lihat rekap spec |
| UI SF-03: Landing Page Publik, Navbar, Mobile & About Us > [Positif] navigasi ke halaman Tentang Kami (/about) menampilkan info & kebijakan menginap | passed | Dihapus; lihat rekap spec |
| UI SF-03: Landing Page Publik, Navbar, Mobile & About Us > [Positif] navbar menyesuaikan status belum login dan sudah login | passed | Dihapus; lihat rekap spec |
| UI SF-03: Landing Page Publik, Navbar, Mobile & About Us > [Negatif] menampilkan pesan gagal muat & tombol Muat Ulang saat API gagal lalu pulih | passed | Dihapus; lihat rekap spec |

### sf-04-search.cy.js

[Screenshot rekap spec](screenshots/ui/sf-04-search.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-04: Pencarian & Ketersediaan Kamar (Publik) > [Positif] mencari kamar tersedia dari form landing page tanpa login | passed | Dihapus; lihat rekap spec |
| UI SF-04: Pencarian & Ketersediaan Kamar (Publik) > [Positif] mencari dan mereset filter tanggal pada halaman /rooms | passed | Dihapus; lihat rekap spec |
| UI SF-04: Pencarian & Ketersediaan Kamar (Publik) > [Negatif] pencarian ditolak jika tanggal check-out tidak setelah check-in | passed | Dihapus; lihat rekap spec |
| UI SF-04: Pencarian & Ketersediaan Kamar (Publik) > [Negatif] pencarian dengan kapasitas tamu melebihi semua kamar menampilkan kamar tidak tersedia | passed | Dihapus; lihat rekap spec |

### sf-05-room-detail.cy.js

[Screenshot rekap spec](screenshots/ui/sf-05-room-detail.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-05: Katalog, Detail Kamar & Kalender Ketersediaan > [Positif] membuka detail kamar menampilkan info, fasilitas, dan tombol pesan | passed | Dihapus; lihat rekap spec |
| UI SF-05: Katalog, Detail Kamar & Kalender Ketersediaan > [Positif] navigasi bulan pada kalender ketersediaan di detail kamar | passed | Dihapus; lihat rekap spec |
| UI SF-05: Katalog, Detail Kamar & Kalender Ketersediaan > [Negatif] membuka detail kamar berstatus Maintenance menampilkan pesan tidak tersedia | passed | Dihapus; lihat rekap spec |

### sf-06-booking.cy.js

[Screenshot rekap spec](screenshots/ui/sf-06-booking.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-06: Pemesanan Kamar, Login Gate & Anti-Bentrok > [Positif] alur login gate redirect booking -> konfirmasi pemesanan -> halaman pembayaran | passed | Dihapus; lihat rekap spec |
| UI SF-06: Pemesanan Kamar, Login Gate & Anti-Bentrok > [Positif] halaman /booking menghitung otomatis durasi menginap dan total pembayaran | passed | Dihapus; lihat rekap spec |
| UI SF-06: Pemesanan Kamar, Login Gate & Anti-Bentrok > [Negatif] mengakses URL /booking/:roomId tanpa login diarahkan ke /login | passed | Dihapus; lihat rekap spec |
| UI SF-06: Pemesanan Kamar, Login Gate & Anti-Bentrok > [Negatif] memesan kamar saat unit sudah penuh di tanggal sama ditolak (409) | passed | Dihapus; lihat rekap spec |

### sf-07-payment.cy.js

[Screenshot rekap spec](screenshots/ui/sf-07-payment.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-07: Pembayaran Daring, Webhook Settlement & Pembatalan > [Positif] webhook settlement mengonfirmasi pembayaran dan UI /payment menampilkan Tagihan Lunas | passed | Dihapus; lihat rekap spec |
| UI SF-07: Pembayaran Daring, Webhook Settlement & Pembatalan > [Positif] pembatalan manual pesanan Pending melalui modal konfirmasi melepas kamar | passed | Dihapus; lihat rekap spec |
| UI SF-07: Pembayaran Daring, Webhook Settlement & Pembatalan > [Negatif] tamu lain dilarang membuka halaman pembayaran reservasi milik pengguna lain | passed | Dihapus; lihat rekap spec |

### sf-08-reservations-ticket.cy.js

[Screenshot rekap spec](screenshots/ui/sf-08-reservations-ticket.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-08: Riwayat Reservasi & Tiket Check-in Digital > [Positif] riwayat reservasi dengan filter tab status dan tiket check-in digital aktif setelah lunas | passed | Dihapus; lihat rekap spec |
| UI SF-08: Riwayat Reservasi & Tiket Check-in Digital > [Positif] kode booking disembunyikan selama reservasi masih berstatus Pending | passed | Dihapus; lihat rekap spec |
| UI SF-08: Riwayat Reservasi & Tiket Check-in Digital > [Negatif] pengguna yang belum punya reservasi melihat pesan kosong di /reservations | passed | Dihapus; lihat rekap spec |
| UI SF-08: Riwayat Reservasi & Tiket Check-in Digital > [Negatif] tamu lain dilarang melihat detail tiket reservasi milik pengguna lain | passed | Dihapus; lihat rekap spec |

### sf-09-invoice.cy.js

[Screenshot rekap spec](screenshots/ui/sf-09-invoice.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-09: Unduh Invoice PDF > [Positif] mengunduh file invoice PDF pada reservasi yang sudah Settlement | passed | Dihapus; lihat rekap spec |
| UI SF-09: Unduh Invoice PDF > [Negatif] tombol unduh invoice tidak tersedia saat Pending dan API menolak akses invoice | passed | Dihapus; lihat rekap spec |

### sf-10-logout.cy.js

[Screenshot rekap spec](screenshots/ui/sf-10-logout.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-10: Sesi Profil & Logout > [Positif] tombol Keluar mengakhiri sesi dan mengarahkan pengguna ke landing page | passed | Dihapus; lihat rekap spec |
| UI SF-10: Sesi Profil & Logout > [Negatif] token rusak atau tidak valid di localStorage membuat rute terproteksi mengarahkan ke /login | passed | Dihapus; lihat rekap spec |

### sf-11-admin-dashboard-rbac.cy.js

[Screenshot rekap spec](screenshots/ui/sf-11-admin-dashboard-rbac.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC) > [Positif] admin melihat statistik okupansi, jadwal hari ini, dan pendapatan di /admin | passed | Dihapus; lihat rekap spec |
| UI SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC) > [Negatif] tamu (Guest) yang membuka URL /admin ditolak dan dialihkan keluar | passed | Dihapus; lihat rekap spec |
| UI SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC) > [Negatif] pengunjung belum login yang membuka /admin diarahkan ke /login | passed | Dihapus; lihat rekap spec |

### sf-12-admin-rooms.cy.js

[Screenshot rekap spec](screenshots/ui/sf-12-admin-rooms.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-12: CRUD Kamar, Unit & Soft Delete (Admin) > [Positif] admin menambah, mengubah, mengelola unit, dan soft-delete kamar via UI | passed | Dihapus; lihat rekap spec |
| UI SF-12: CRUD Kamar, Unit & Soft Delete (Admin) > [Positif] filter status kamar Semua, Tersedia, dan Perbaikan bekerja | passed | Dihapus; lihat rekap spec |
| UI SF-12: CRUD Kamar, Unit & Soft Delete (Admin) > [Negatif] menghapus kamar yang masih memiliki reservasi aktif ditolak | passed | Dihapus; lihat rekap spec |

### sf-13-admin-facilities.cy.js

[Screenshot rekap spec](screenshots/ui/sf-13-admin-facilities.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-13: CRUD Fasilitas (Admin) > [Positif] admin menambah, mengubah, dan menghapus fasilitas via UI | passed | Dihapus; lihat rekap spec |
| UI SF-13: CRUD Fasilitas (Admin) > [Negatif] admin gagal menambah fasilitas dengan nama duplikat (AC) | passed | Dihapus; lihat rekap spec |

### sf-14-admin-gallery.cy.js

[Screenshot rekap spec](screenshots/ui/sf-14-admin-gallery.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-14: Galeri Foto Kamar (Admin) > [Positif] admin mengunggah 2 foto PNG, menetapkan foto utama, dan menghapus foto via UI | passed | Dihapus; lihat rekap spec |
| UI SF-14: Galeri Foto Kamar (Admin) > [Negatif] tombol unggah tersembunyi saat belum ada file dan server menolak upload kosong / non-gambar | passed | Dihapus; lihat rekap spec |

### sf-15-admin-reservations.cy.js

[Screenshot rekap spec](screenshots/ui/sf-15-admin-reservations.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-15: Monitoring Reservasi Masuk (Admin) > [Positif] admin mencari kode booking dan membuka modal detail di /admin/reservations | passed | Dihapus; lihat rekap spec |
| UI SF-15: Monitoring Reservasi Masuk (Admin) > [Negatif] pencarian reservasi dengan kata kunci tidak cocok menampilkan state kosong | passed | Dihapus; lihat rekap spec |

### sf-16-admin-checkin.cy.js

[Screenshot rekap spec](screenshots/ui/sf-16-admin-checkin.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-16: Check-in & Check-out Tamu (Admin) > [Positif] verifikasi kode booking valid hari ini lalu proses Check-in dan Check-out via UI | passed | Dihapus; lihat rekap spec |
| UI SF-16: Check-in & Check-out Tamu (Admin) > [Negatif] verifikasi kode booking yang tidak terdaftar menampilkan pesan tidak ditemukan | passed | Dihapus; lihat rekap spec |
| UI SF-16: Check-in & Check-out Tamu (Admin) > [Negatif] reservasi berstatus Pending (belum bayar) tidak diizinkan Check-in | passed | Dihapus; lihat rekap spec |
| UI SF-16: Check-in & Check-out Tamu (Admin) > [Negatif] reservasi Confirmed dengan tanggal Check-in mendatang ditolak Check-in hari ini (BR-10) | passed | Dihapus; lihat rekap spec |

### sf-17-admin-reports.cy.js

[Screenshot rekap spec](screenshots/ui/sf-17-admin-reports.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-17: Laporan Pendapatan Bulanan (Admin) > [Positif] admin melihat rekap pendapatan bulanan dan mengekspor laporan CSV | failed | Dihapus; lihat rekap spec |
| UI SF-17: Laporan Pendapatan Bulanan (Admin) > [Negatif] memilih periode bulan tanpa transaksi lunas menampilkan pesan belum ada data | passed | Dihapus; lihat rekap spec |

## Menjalankan ulang

Dari root proyek: `node scripts/cypress-report.cjs`. Aplikasi, API, database, akun seed, dan dependensi Cypress harus sudah tersedia.
