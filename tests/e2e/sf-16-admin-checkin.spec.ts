import { test, expect } from '@playwright/test';
import {
  apiCreateTempBooking,
  apiCreateTempRoom,
  apiGetAdminBookingCode,
  apiLogin,
  apiSettleBookingViaWebhook,
  dbCleanupReservation,
  dbCleanupRoom,
  getWibDateStr,
  uiLogin,
} from './helpers/e2e-helper';

test.describe('SF-16: Check-in & Check-out Tamu (Admin)', () => {
  test('[Positif] verifikasi kode booking valid hari ini lalu proses Check-in dan Check-out via UI', async ({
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
        checkInDate: getWibDateStr(0),
        checkOutDate: getWibDateStr(1),
      });
      resId = booking.id;
      const bookingCode = await apiSettleBookingViaWebhook(
        request,
        adminAuth.token,
        resId,
        booking.totalPrice
      );

      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto('/admin/checkin');

      await page.getByPlaceholder(/Ketik Kode Booking/i).fill(bookingCode);
      await page.getByRole('button', { name: /Verifikasi Kode/i }).click();

      await expect(page.getByText(/Memenuhi Syarat Check-in Hari Ini/i)).toBeVisible();
      await page.getByRole('button', { name: /Konfirmasi Check-in & Serahkan Kunci/i }).click();
      await expect(page.getByText(/Check-in berhasil dikonfirmasi/i)).toBeVisible();

      await page.getByRole('button', { name: /Proses Check-out & Selesaikan Menginap/i }).click();
      await expect(page.getByText(/Check-out berhasil diproses/i)).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Negatif] verifikasi kode booking yang tidak terdaftar menampilkan pesan tidak ditemukan', async ({
    page,
  }) => {
    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/checkin');

    await page.getByPlaceholder(/Ketik Kode Booking/i).fill('HSR-INVALID-9999');
    await page.getByRole('button', { name: /Verifikasi Kode/i }).click();

    await expect(page.getByText(/tidak ditemukan/i).first()).toBeVisible();
  });

  test('[Negatif] reservasi berstatus Pending (belum bayar) tidak diizinkan Check-in', async ({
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
        checkInDate: getWibDateStr(0),
        checkOutDate: getWibDateStr(1),
      });
      resId = booking.id;
      const bookingCode = await apiGetAdminBookingCode(request, adminAuth.token, resId);

      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto('/admin/checkin');

      await page.getByPlaceholder(/Ketik Kode Booking/i).fill(bookingCode);
      await page.getByRole('button', { name: /Verifikasi Kode/i }).click();

      await expect(page.getByRole('button', { name: /Check-in Tidak Tersedia/i })).toBeVisible();
      await expect(page.getByText(/belum lunas/i).first()).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Negatif] reservasi Confirmed dengan tanggal Check-in mendatang ditolak Check-in hari ini (BR-10)', async ({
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
        checkInDate: getWibDateStr(5),
        checkOutDate: getWibDateStr(6),
      });
      resId = booking.id;
      const bookingCode = await apiSettleBookingViaWebhook(
        request,
        adminAuth.token,
        resId,
        booking.totalPrice
      );

      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto('/admin/checkin');

      await page.getByPlaceholder(/Ketik Kode Booking/i).fill(bookingCode);
      await page.getByRole('button', { name: /Verifikasi Kode/i }).click();

      await expect(page.getByRole('button', { name: /Check-in Tidak Tersedia/i })).toBeVisible();
      await expect(page.getByText(/Belum memasuki jadwal Check-in/i)).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
    }
  });
});
