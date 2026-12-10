import { test, expect } from '@playwright/test';
import {
  apiCreateTempBooking,
  apiCreateTempRoom,
  apiLogin,
  dbCleanupReservation,
  dbCleanupRoom,
  getWibDateStr,
  uiLogin,
} from './helpers/e2e-helper';

test.describe('SF-06: Pemesanan Kamar, Login Gate & Anti-Bentrok', () => {
  test('[Positif] alur login gate redirect booking -> konfirmasi pemesanan -> halaman pembayaran', async ({
    page,
  }) => {
    const checkIn = getWibDateStr(40);
    const checkOut = getWibDateStr(42);
    let createdResId = '';

    try {
      await page.goto('/rooms');
      await page.locator('a[href^="/rooms/"]').first().click();
      await expect(page).toHaveURL(/\/rooms\/\d+/);

      const dateInputs = page.locator('input[type="date"]');
      await dateInputs.nth(0).fill(checkIn);
      await dateInputs.nth(1).fill(checkOut);

      await page.getByRole('button', { name: /Pesan Kamar \(Login Diperlukan\)/i }).click();
      await expect(page).toHaveURL(/\/login\?redirect=%2Fbooking%2F/);

      await page.locator('#email').fill('guest@example.com');
      await page.locator('#password').fill('guest123');
      await page.getByRole('button', { name: /^Login$/i }).click();

      await expect(page).toHaveURL(/\/booking\/\d+/);
      expect(page.url()).toContain(`check_in=${checkIn}`);

      await page.getByRole('button', { name: /Konfirmasi & Lanjutkan Pembayaran/i }).click();
      await expect(page).toHaveURL(/\/payment\/(\d+)/);

      const match = page.url().match(/\/payment\/(\d+)/);
      createdResId = match?.[1] || '';
      await expect(page.getByRole('button', { name: /Bayar Sekarang via Midtrans/i })).toBeVisible();
    } finally {
      if (createdResId) dbCleanupReservation(createdResId);
    }
  });

  test('[Positif] halaman /booking menghitung otomatis durasi menginap dan total pembayaran', async ({
    page,
  }) => {
    const checkIn = getWibDateStr(43);
    const checkOut = getWibDateStr(46); // 3 nights

    await uiLogin(page, 'guest@example.com', 'guest123');
    await expect(page).toHaveURL(/\/$/);

    await page.goto(`/booking/1?check_in=${checkIn}&check_out=${checkOut}&guests=1&rooms=1`);
    await expect(page.getByText('3 Malam', { exact: true })).toBeVisible();
    await expect(page.getByText(/Total Pembayaran/i)).toBeVisible();
  });

  test('[Negatif] mengakses URL /booking/:roomId tanpa login diarahkan ke /login', async ({
    page,
  }) => {
    await page.goto('/booking/1');
    await expect(page).toHaveURL(/\/login/);
  });

  test('[Negatif] memesan kamar saat unit sudah penuh di tanggal sama ditolak (409)', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guestAuth = await apiLogin(request, 'guest@example.com', 'guest123');

    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    const checkIn = getWibDateStr(48);
    const checkOut = getWibDateStr(50);

    try {
      await apiCreateTempBooking(request, guestAuth.token, {
        roomId: tempRoom.id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
      });

      await uiLogin(page, 'guest@example.com', 'guest123');
      await expect(page).toHaveURL(/\/$/);

      await page.goto(
        `/booking/${tempRoom.id}?check_in=${checkIn}&check_out=${checkOut}&guests=1&rooms=1`
      );
      await page.getByRole('button', { name: /Konfirmasi & Lanjutkan Pembayaran/i }).click();

      await expect(page.getByRole('heading', { name: /Kamar Tidak Lagi Tersedia/i })).toBeVisible();
    } finally {
      dbCleanupRoom(tempRoom.id);
    }
  });
});
