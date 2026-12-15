# Bukti Pengujian Otomatis Cypress — Homestay

Waktu mulai (WIB): Selasa, 15 Desember 2026 pukul 11.52.19 WIB.
Waktu mulai: 2026-12-15T04:52:19.294Z (UTC).
Browser: chrome 158.0.8127.109. Cypress: 16.5.1.

Total: **2**; lulus: **2**; gagal: **0**; pending: **0**; dilewati: **0**.
Durasi pengujian: 10.4 detik. Jumlah spec: 1.
Jumlah screenshot PNG tersimpan: 1 (SUMMARY saja).

Hanya SUMMARY.png pada setiap folder spec yang dipertahankan. Screenshot per skenario telah dihapus sesuai permintaan.
Status resmi dan jumlah hasil tetap mengacu pada hasil eksekusi di results.json. SUMMARY diambil dalam hook after; indikator test terakhir di runner masih dapat terlihat berjalan. Gunakan index.html untuk rekap hasil final.
Skenario settlement pembayaran menggunakan webhook sandbox melalui helper pengujian; hasil ini tidak membuktikan transaksi uang nyata atau alur lengkap antarmuka Midtrans.

## Rekap per spec

| Spec | Total | Lulus | Gagal | Pending | Dilewati |
| --- | ---: | ---: | ---: | ---: | ---: |
| cypress\e2e\ui\sf-17-admin-reports.cy.js | 2 | 2 | 0 | 0 | 0 |

## Screenshot dan skenario

### sf-17-admin-reports.cy.js

[Screenshot rekap spec](screenshots/sf-17-admin-reports.cy.js/SUMMARY.png)

| Skenario | Status | Screenshot |
| --- | --- | --- |
| UI SF-17: Laporan Pendapatan Bulanan (Admin) > [Positif] admin melihat rekap pendapatan bulanan dan mengekspor laporan CSV | passed | Dihapus; lihat rekap spec |
| UI SF-17: Laporan Pendapatan Bulanan (Admin) > [Negatif] memilih periode bulan tanpa transaksi lunas menampilkan pesan belum ada data | passed | Dihapus; lihat rekap spec |

## Menjalankan ulang

Dari root proyek: `node scripts/cypress-report.cjs`. Aplikasi, API, database, akun seed, dan dependensi Cypress harus sudah tersedia.
