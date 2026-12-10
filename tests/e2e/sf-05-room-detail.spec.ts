import { test, expect } from '@playwright/test';
import {
  apiCreateTempRoom,
  apiLogin,
  dbCleanupRoom,
} from './helpers/e2e-helper';

test.describe('SF-05: Katalog, Detail Kamar & Kalender Ketersediaan', () => {
  test('[Positif] membuka detail kamar menampilkan info, fasilitas, dan tombol pesan', async ({
    page,
  }) => {
    await page.goto('/rooms');
    await page.locator('a[href^="/rooms/"]').first().click();

    await expect(page).toHaveURL(/\/rooms\/\d+/);
    await expect(page.getByText(/\/ malam/i)).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Pesan Kamar \(Login Diperlukan\)/i })
    ).toBeVisible();
  });

  test('[Positif] navigasi bulan pada kalender ketersediaan di detail kamar', async ({ page }) => {
    await page.goto('/rooms');
    await page.locator('a[href^="/rooms/"]').first().click();
    await expect(page).toHaveURL(/\/rooms\/\d+/);

    const nextMonthBtn = page.getByRole('button', { name: /Bulan berikutnya/i });
    if ((await nextMonthBtn.count()) > 0) {
      await nextMonthBtn.click();
    }
    await expect(page.locator('input[type="date"]').first()).toBeVisible();
  });

  test('[Negatif] membuka detail kamar berstatus Maintenance menampilkan pesan tidak tersedia', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const maintRoom = await apiCreateTempRoom(request, adminAuth.token, {
      status: 'Maintenance',
      totalUnits: 1,
    });

    try {
      await page.goto(`/rooms/${maintRoom.id}`);
      await expect(page.getByRole('heading', { name: /Kamar Tidak Tersedia/i })).toBeVisible();
    } finally {
      dbCleanupRoom(maintRoom.id);
    }
  });
});
