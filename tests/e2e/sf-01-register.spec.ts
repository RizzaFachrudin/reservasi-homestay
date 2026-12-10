import { test, expect } from '@playwright/test';
import { dbCleanupUserByEmail, uniqueSuffix } from './helpers/e2e-helper';

test.describe('SF-01: Registrasi Akun Tamu', () => {
  test('[Positif] registrasi akun tamu baru berhasil lalu diarahkan ke beranda', async ({
    page,
  }) => {
    const email = `e2e-reg-${uniqueSuffix()}@example.com`;
    try {
      await page.goto('/register');
      await page.locator('#name').fill('Tamu Uji E2E');
      await page.locator('#email').fill(email);
      await page.locator('#password').fill('password123');
      await page.locator('#phone').fill('081234567899');
      await page.getByRole('button', { name: /^Daftar$/i }).click();

      await expect(page).toHaveURL(/\/$/);
    } finally {
      dbCleanupUserByEmail(email);
    }
  });

  test('[Negatif] registrasi dengan email duplikat ditolak', async ({ page }) => {
    await page.goto('/register');
    await page.locator('#name').fill('Duplikat Tamu');
    await page.locator('#email').fill('guest@example.com');
    await page.locator('#password').fill('password123');
    await page.locator('#phone').fill('081234567890');
    await page.getByRole('button', { name: /^Daftar$/i }).click();

    await expect(page.getByText(/Email sudah terdaftar/i)).toBeVisible();
  });

  test('[Negatif] registrasi dengan password kurang dari 8 karakter ditolak', async ({
    page,
  }) => {
    await page.goto('/register');
    await page.locator('#name').fill('Tamu Pendek');
    await page.locator('#email').fill(`short-${uniqueSuffix()}@example.com`);
    await page.locator('#password').fill('12345');
    await page.locator('#phone').fill('081234567890');
    await page.getByRole('button', { name: /^Daftar$/i }).click();

    await expect(page.getByText(/Password minimal 8 karakter/i)).toBeVisible();
  });
});
