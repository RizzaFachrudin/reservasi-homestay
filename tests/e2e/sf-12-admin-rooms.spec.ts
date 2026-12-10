import { test, expect } from '@playwright/test';
import {
  apiCreateTempBooking,
  apiCreateTempRoom,
  apiLogin,
  dbCleanupRoom,
  getWibDateStr,
  uiLogin,
  uniqueSuffix,
} from './helpers/e2e-helper';

test.describe('SF-12: CRUD Kamar, Unit & Soft Delete (Admin)', () => {
  test('[Positif] admin menambah, mengubah, mengelola unit, dan soft-delete kamar via UI', async ({
    page,
  }) => {
    const suffix = uniqueSuffix();
    const roomName = `E2E Villa ${suffix}`;
    const updatedName = `E2E Villa Edited ${suffix}`;

    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/rooms');

    // 1. Create room
    await page.getByRole('button', { name: /Tambah Kamar/i }).click();
    await page.getByPlaceholder('Misal: Kamar Suite Garden View').fill(roomName);
    await page.getByRole('button', { name: /^Buat Kamar$/i }).click();
    await expect(page.getByText(roomName).first()).toBeVisible();

    const row = page.locator('tr', { hasText: roomName });

    // 2. Manage Units: add unit "505"
    await row.getByRole('button', { name: /Kelola Unit/i }).click();
    await page.getByPlaceholder('Contoh: 303').fill('505');
    await page.getByRole('button', { name: /^Tambah$/i }).click();
    await expect(page.getByText('505')).toBeVisible();
    await page.locator('div.fixed button', { has: page.locator('svg') }).first().click();

    // 3. Edit room name
    await row.getByTitle('Edit Kamar').click();
    await page.getByPlaceholder('Misal: Kamar Suite Garden View').fill(updatedName);
    await page.getByRole('button', { name: /Simpan Perubahan/i }).click();
    await expect(page.getByText(updatedName).first()).toBeVisible();

    // 4. Soft delete room
    const editedRow = page.locator('tr', { hasText: updatedName });
    await editedRow.getByTitle('Hapus Kamar').click();
    await page.getByRole('button', { name: /Ya, Hapus/i }).click();
    await expect(page.getByText(`Kamar "${updatedName}" berhasil dihapus`)).toBeVisible();
  });

  test('[Positif] filter status kamar Semua, Tersedia, dan Perbaikan bekerja', async ({ page }) => {
    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/rooms');

    await page.getByRole('button', { name: /^Tersedia \(/i }).click();
    await page.getByRole('button', { name: /^Perbaikan \(/i }).click();
    await page.getByRole('button', { name: /^Semua \(/i }).click();
    await expect(page.locator('table')).toBeVisible();
  });

  test('[Negatif] menghapus kamar yang masih memiliki reservasi aktif ditolak', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const guestAuth = await apiLogin(request, 'guest@example.com', 'guest123');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });

    try {
      await apiCreateTempBooking(request, guestAuth.token, {
        roomId: tempRoom.id,
        checkInDate: getWibDateStr(72),
        checkOutDate: getWibDateStr(74),
      });

      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto('/admin/rooms');

      const row = page.locator('tr', { hasText: tempRoom.name });
      await row.getByTitle('Hapus Kamar').click();
      await page.getByRole('button', { name: /Ya, Hapus/i }).click();

      await expect(page.getByText(/masih memiliki reservasi aktif/i)).toBeVisible();
    } finally {
      dbCleanupRoom(tempRoom.id);
    }
  });
});
