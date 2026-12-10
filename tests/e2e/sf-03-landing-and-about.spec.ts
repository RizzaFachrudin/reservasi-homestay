import { test, expect } from '@playwright/test';
import { uiLogin } from './helpers/e2e-helper';

test.describe('SF-03: Landing Page Publik, Navbar & About Us', () => {
  test('[Positif] landing page publik tampil lengkap tanpa login dan responsif', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Menginap nyaman, seperti pulang ke rumah/i })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: /Kamar Unggulan/i })).toBeVisible();
    await expect(page.getByText('Gagal memuat data kamar dan fasilitas')).toHaveCount(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 2
    );
    expect(overflow).toBe(true);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('[Positif] navigasi ke halaman Tentang Kami (/about) menampilkan info & kebijakan menginap', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    if (isMobile) {
      await page.getByRole('button', { name: 'Buka menu' }).click();
    }
    await page.getByRole('link', { name: 'Tentang Kami' }).first().click();

    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByText(/13:00 WIB/i).first()).toBeVisible();
    await expect(page.getByText(/11:00.*12:00 WIB/i).first()).toBeVisible();
  });

  test('[Positif] navbar menyesuaikan status belum login dan sudah login', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    if (isMobile) {
      await page.getByRole('button', { name: 'Buka menu' }).click();
    }
    await expect(page.getByRole('link', { name: 'Masuk' }).first()).toBeVisible();

    await uiLogin(page, 'guest@example.com', 'guest123');
    await expect(page).toHaveURL(/\/$/);
    if (isMobile) {
      await page.getByRole('button', { name: 'Buka menu' }).click();
    }
    await expect(page.getByRole('button', { name: /Keluar/i })).toBeVisible();
  });

  test('[Negatif] menampilkan pesan gagal muat & tombol Muat Ulang saat API gagal lalu pulih', async ({
    page,
  }) => {
    await page.route('**/api/rooms*', (route) => route.abort());
    await page.goto('/');

    await expect(
      page.getByText(/Gagal memuat data kamar dan fasilitas\. Silakan coba lagi\./i)
    ).toBeVisible();
    const retryBtn = page.getByRole('button', { name: /Muat Ulang/i });
    await expect(retryBtn).toBeVisible();

    await page.unroute('**/api/rooms*');
    await retryBtn.click();
    await expect(page.getByText(/Gagal memuat data kamar dan fasilitas/i)).toHaveCount(0);
  });
});
