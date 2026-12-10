import { test, expect } from '@playwright/test';
import {
  apiCreateTempBooking,
  apiCreateTempRoom,
  apiLogin,
  apiSettleBookingViaWebhook,
  dbCleanupReservation,
  dbCleanupRoom,
  getWibDateStr,
  uiLogin,
} from './helpers/e2e-helper';

test.describe('SF-17: Laporan Pendapatan Bulanan (Admin)', () => {
  test('[Positif] admin melihat rekap pendapatan bulanan dan mengekspor laporan CSV', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guestAuth = await apiLogin(request, 'guest@example.com', 'guest123');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, {
      pricePerNight: 550000,
      totalUnits: 1,
    });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guestAuth.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(0),
        checkOutDate: getWibDateStr(1),
      });
      resId = booking.id;
      await apiSettleBookingViaWebhook(request, adminAuth.token, resId, booking.totalPrice);

      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto('/admin/reports');

      await expect(page.getByRole('button', { name: /Cetak \/ Simpan PDF/i })).toBeEnabled();
      const csvBtn = page.getByRole('button', { name: /Ekspor CSV/i });
      await expect(csvBtn).toBeEnabled();

      const downloadPromise = page.waitForEvent('download');
      await csvBtn.click();
      const download = await downloadPromise;
      expect(download.suggestedFilename().toLowerCase()).toContain('.csv');
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Negatif] memilih periode bulan tanpa transaksi lunas menampilkan pesan belum ada data', async ({
    page,
  }) => {
    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/reports');

    const pastYear = new Date().getFullYear() - 2;
    const selects = page.locator('select');
    await selects.nth(0).selectOption('1');
    await selects.nth(1).selectOption(String(pastYear));

    await expect(
      page.getByRole('heading', { name: /Tidak ada data pada periode yang dipilih/i })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /Ekspor CSV/i })).toBeDisabled();
  });
});
