import { test, expect } from '@playwright/test';
import { uiLogin } from './helpers/e2e-helper';

test.describe('SF-10: Sesi Profil & Logout', () => {
  test('[Positif] tombol Keluar mengakhiri sesi dan mengarahkan pengguna ke landing page', async ({
    page,
    isMobile,
  }) => {
    await uiLogin(page, 'guest@example.com', 'guest123');
    await expect(page).toHaveURL(/\/$/);

    if (isMobile) {
      await page.getByRole('button', { name: 'Buka menu' }).click();
    }
    await page.getByRole('button', { name: /Keluar/i }).click();

    await expect(page).toHaveURL(/\/$/);
    if (isMobile) {
      await page.getByRole('button', { name: 'Buka menu' }).click();
    }
    await expect(page.getByRole('link', { name: 'Masuk' }).first()).toBeVisible();
  });

  test('[Negatif] token rusak atau tidak valid di localStorage membuat rute terproteksi menolak akses', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('token', 'invalid.expired.token');
      localStorage.setItem(
        'user',
        JSON.stringify({ id: '999', name: 'Fake', email: 'fake@example.com', role: 'Guest' })
      );
    });

    await page.goto('/reservations');
    // ProtectedRoute/AuthContext validates /auth/me -> fails -> redirects to /login or displays error
    await expect(page).toHaveURL(/\/login/);
  });
});
