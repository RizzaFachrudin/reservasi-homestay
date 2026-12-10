import { test, expect } from '@playwright/test';
import { uiLogin } from './helpers/e2e-helper';

test.describe('SF-02: Login (Tamu & Admin) dan Redirect', () => {
  test('[Positif] login sebagai Tamu mengarahkan ke landing page', async ({ page }) => {
    await uiLogin(page, 'guest@example.com', 'guest123');
    await expect(page).toHaveURL(/\/$/);
  });

  test('[Positif] login sebagai Admin mengarahkan ke Dashboard Admin', async ({ page }) => {
    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
  });

  test('[Positif] login dengan parameter redirect mengarahkan kembali ke halaman tujuan', async ({
    page,
  }) => {
    await page.goto('/login?redirect=%2Frooms');
    await page.locator('#email').fill('guest@example.com');
    await page.locator('#password').fill('guest123');
    await page.getByRole('button', { name: /^Login$/i }).click();

    await expect(page).toHaveURL(/\/rooms$/);
  });

  test('[Negatif] login dengan password salah menampilkan pesan error', async ({ page }) => {
    await uiLogin(page, 'guest@example.com', 'password-salah-123');
    await expect(page.getByText(/Email atau password salah/i)).toBeVisible();
  });

  test('[Negatif] open redirect eksternal tidak valid diabaikan demi keamanan (BR-19)', async ({
    page,
  }) => {
    await page.goto('/login?redirect=//evil.example.com');
    await page.locator('#email').fill('guest@example.com');
    await page.locator('#password').fill('guest123');
    await page.getByRole('button', { name: /^Login$/i }).click();

    await expect(page).toHaveURL(/\/$/);
  });
});
