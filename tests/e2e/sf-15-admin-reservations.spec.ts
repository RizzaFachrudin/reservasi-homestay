import { test, expect } from '@playwright/test';
import {
  apiCreateTempBooking,
  apiCreateTempRoom,
  apiGetAdminBookingCode,
  apiLogin,
  dbCleanupReservation,
  dbCleanupRoom,
  getWibDateStr,
  uiLogin,
} from './helpers/e2e-helper';

test.describe('SF-15: Monitoring Reservasi Masuk (Admin)', () => {
  test('[Positif] admin mencari kode booking, filter tab status, dan membuka modal detail', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guestAuth = await apiLogin(request, 'guest@example.com', 'guest123');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guestAuth.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(75),
        checkOutDate: getWibDateStr(77),
      });
      resId = booking.id;
      const bookingCode = await apiGetAdminBookingCode(request, adminAuth.token, resId);

      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto('/admin/reservations');

      await page.getByPlaceholder(/Contoh: HSR-2026/i).fill(bookingCode);
      await page.getByRole('button', { name: /Terapkan/i }).click();

      await expect(page.getByText(bookingCode)).toBeVisible();
      await page.getByRole('button', { name: /Detail/i }).first().click();
      await expect(page.getByText(tempRoom.name).first()).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Negatif] pencarian reservasi dengan kata kunci tidak cocok menampilkan state kosong', async ({
    page,
  }) => {
    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/reservations');

    await page.getByPlaceholder(/Contoh: HSR-2026/i).fill('KODE-TIDAK-ADA-99999');
    await page.getByRole('button', { name: /Terapkan/i }).click();

    await expect(page.getByText(/Tidak ada data reservasi yang ditemukan/i)).toBeVisible();
  });
});
