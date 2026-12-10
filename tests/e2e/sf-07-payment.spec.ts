import { test, expect } from '@playwright/test';
import {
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

test.describe('SF-07: Pembayaran Daring, Webhook Settlement & Pembatalan', () => {
  test('[Positif] webhook settlement mengonfirmasi pembayaran dan UI /payment menampilkan Tagihan Lunas', async ({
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
        checkInDate: getWibDateStr(52),
        checkOutDate: getWibDateStr(54),
      });
      resId = booking.id;

      await uiLogin(page, 'guest@example.com', 'guest123');
      await expect(page).toHaveURL(/\/$/);

      await page.goto(`/payment/${resId}`);
      await expect(page.getByRole('button', { name: /Bayar Sekarang via Midtrans/i })).toBeVisible();

      const bookingCode = await apiSettleBookingViaWebhook(
        request,
        adminAuth.token,
        resId,
        booking.totalPrice
      );

      await page.reload();
      await expect(page.getByText(/Tagihan Lunas \(Settlement\)/i)).toBeVisible();
      await expect(page.getByText(bookingCode).first()).toBeVisible();
      await expect(page.getByRole('button', { name: /Unduh Invoice PDF/i })).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Positif] pembatalan manual pesanan Pending melalui modal konfirmasi melepas kamar', async ({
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
        checkInDate: getWibDateStr(55),
        checkOutDate: getWibDateStr(57),
      });
      resId = booking.id;

      await uiLogin(page, 'guest@example.com', 'guest123');
      await expect(page).toHaveURL(/\/$/);

      await page.goto(`/payment/${resId}`);
      await page.getByRole('button', { name: /Batalkan Pesanan Ini/i }).click();
      await page.getByRole('button', { name: /Ya, Batalkan Pesanan/i }).click();

      await expect(page.getByRole('link', { name: /Pesan Ulang Kamar Ini/i })).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Negatif] tamu lain dilarang membuka halaman pembayaran reservasi milik pengguna lain', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guest1Auth = await apiLogin(request, 'guest@example.com', 'guest123');
    const guest2 = await apiRegisterTempGuest(request, 'e2e-pay-other');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guest1Auth.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(58),
        checkOutDate: getWibDateStr(59),
      });
      resId = booking.id;

      await uiLogin(page, guest2.email, guest2.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto(`/payment/${resId}`);
      await expect(page.getByText(/tidak memiliki akses|tidak ditemukan/i).first()).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
      dbCleanupUserByEmail(guest2.email);
    }
  });
});
