import { test, expect } from '@playwright/test';

test.describe('Admin RBAC, Dashboard & Operational Pages (SF-11..SF-17)', () => {
  test('blocks Guest from accessing /admin routes (SF-11 security)', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#email').fill('guest@example.com');
    await page.locator('#password').fill('guest123');
    await page.getByRole('button', { name: /^Login$/i }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/admin');
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test('logs in as Admin and verifies Dashboard, Rooms, Facilities, Reservations, Check-in & Reports', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/login');
    await page.locator('#email').fill('admin@homestay.com');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: /^Login$/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const adminPaths = [
      '/admin/rooms',
      '/admin/facilities',
      '/admin/reservations',
      '/admin/checkin',
      '/admin/reports',
    ];

    for (const path of adminPaths) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator('main')).toBeVisible();
    }

    // Verify Monthly Reports page controls exist
    await expect(page.getByRole('button', { name: /Cetak/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Ekspor CSV/i })).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
