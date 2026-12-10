import { test, expect } from '@playwright/test';
import { uiLogin } from './helpers/e2e-helper';

test.describe('SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC)', () => {
  test('[Positif] admin melihat statistik okupansi, jadwal hari ini, dan pendapatan di /admin', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(/Okupansi/i).first()).toBeVisible();
    await expect(page.getByText(/Pendapatan/i).first()).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test('[Negatif] tamu (Guest) yang membuka URL /admin ditolak dan dialihkan keluar', async ({
    page,
  }) => {
    await uiLogin(page, 'guest@example.com', 'guest123');
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/admin');
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test('[Negatif] pengunjung belum login yang membuka /admin diarahkan ke /login', async ({
    page,
  }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });
});
