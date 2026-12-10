import { test, expect } from '@playwright/test';
import {
  API_URL,
  apiCreateTempBooking,
  apiCreateTempRoom,
  apiLogin,
  apiRegisterTempGuest,
  apiSettleBookingViaWebhook,
  dbCleanupReservation,
  dbCleanupRoom,
  dbCleanupUserByEmail,
  getWibDateStr,
  uiLogin,
} from './helpers/e2e-helper';

test.describe('SF-09: Unduh Invoice PDF', () => {
  test('[Positif] mengunduh file invoice PDF pada reservasi yang sudah Settlement', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guest = await apiRegisterTempGuest(request, 'e2e-inv-ok');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guest.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(67),
        checkOutDate: getWibDateStr(69),
      });
      resId = booking.id;
      await apiSettleBookingViaWebhook(request, adminAuth.token, resId, booking.totalPrice);

      await uiLogin(page, guest.email, guest.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto(`/reservations/${resId}`);
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: /Unduh Invoice PDF/i }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename().toLowerCase()).toContain('.pdf');
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
      dbCleanupUserByEmail(guest.email);
    }
  });

  test('[Negatif] tombol unduh invoice tidak tersedia saat Pending dan API menolak akses invoice', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guest = await apiRegisterTempGuest(request, 'e2e-inv-pending');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guest.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(70),
        checkOutDate: getWibDateStr(71),
      });
      resId = booking.id;

      await uiLogin(page, guest.email, guest.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto(`/reservations/${resId}`);
      await expect(page.getByRole('button', { name: /Unduh Invoice PDF/i })).toHaveCount(0);

      const apiInvRes = await request.get(`${API_URL}/reservations/${resId}/invoice`, {
        headers: { Authorization: `Bearer ${guest.token}` },
      });
      expect(apiInvRes.status()).toBe(400);
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
      dbCleanupUserByEmail(guest.email);
    }
  });
});
