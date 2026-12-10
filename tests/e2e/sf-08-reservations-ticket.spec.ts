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

test.describe('SF-08: Riwayat Reservasi & Tiket Check-in Digital', () => {
  test('[Positif] riwayat reservasi dengan filter tab status dan tiket check-in digital aktif setelah lunas', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guest = await apiRegisterTempGuest(request, 'e2e-ticket');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guest.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(60),
        checkOutDate: getWibDateStr(62),
      });
      resId = booking.id;
      const bookingCode = await apiSettleBookingViaWebhook(
        request,
        adminAuth.token,
        resId,
        booking.totalPrice
      );

      await uiLogin(page, guest.email, guest.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto('/reservations');
      await expect(page.getByText(bookingCode)).toBeVisible();
      await page.getByRole('button', { name: /Terkonfirmasi \/ Check-in/i }).click();
      await expect(page.getByText(bookingCode)).toBeVisible();

      await page.goto(`/reservations/${resId}`);
      await expect(page.getByText(bookingCode).first()).toBeVisible();
      await expect(page.getByText(/Terkonfirmasi|Settlement/i).first()).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
      dbCleanupUserByEmail(guest.email);
    }
  });

  test('[Positif] kode booking disembunyikan selama reservasi masih berstatus Pending', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guest = await apiRegisterTempGuest(request, 'e2e-mask');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guest.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(63),
        checkOutDate: getWibDateStr(64),
      });
      resId = booking.id;

      await uiLogin(page, guest.email, guest.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto('/reservations');
      await expect(page.getByText(/Kode Check-in Terbit Setelah Bayar/i)).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
      dbCleanupUserByEmail(guest.email);
    }
  });

  test('[Negatif] pengguna yang belum punya reservasi melihat pesan kosong di /reservations', async ({
    page,
    request,
  }) => {
    const freshGuest = await apiRegisterTempGuest(request, 'e2e-empty');

    try {
      await uiLogin(page, freshGuest.email, freshGuest.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto('/reservations');
      await expect(
        page.getByRole('heading', { name: /Belum Ada Riwayat Reservasi/i })
      ).toBeVisible();
    } finally {
      dbCleanupUserByEmail(freshGuest.email);
    }
  });

  test('[Negatif] tamu lain dilarang melihat detail tiket reservasi milik pengguna lain', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guest1Auth = await apiLogin(request, 'guest@example.com', 'guest123');
    const guest2 = await apiRegisterTempGuest(request, 'e2e-other-ticket');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });
    let resId = '';

    try {
      const booking = await apiCreateTempBooking(request, guest1Auth.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(65),
        checkOutDate: getWibDateStr(66),
      });
      resId = booking.id;

      await uiLogin(page, guest2.email, guest2.password);
      await expect(page).toHaveURL(/\/$/);

      await page.goto(`/reservations/${resId}`);
      await expect(page.getByRole('heading', { name: /Reservasi Tidak Ditemukan/i })).toBeVisible();
    } finally {
      if (resId) dbCleanupReservation(resId);
      dbCleanupRoom(tempRoom.id);
      dbCleanupUserByEmail(guest2.email);
    }
  });
});
