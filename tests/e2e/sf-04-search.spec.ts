import { test, expect } from '@playwright/test';
import { getWibDateStr } from './helpers/e2e-helper';

test.describe('SF-04: Pencarian & Ketersediaan Kamar (Publik)', () => {
  test('[Positif] mencari kamar tersedia dari form landing page tanpa login', async ({ page }) => {
    const checkIn = getWibDateStr(10);
    const checkOut = getWibDateStr(12);

    await page.goto('/');
    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.nth(0).fill(checkIn);
    await dateInputs.nth(1).fill(checkOut);
    await page.getByRole('button', { name: /^Cari$/i }).click();

    await expect(page).toHaveURL(new RegExp(`/rooms\\?.*check_in=${checkIn}`));
    await expect(page.getByRole('heading', { name: /Kamar yang Tersedia/i })).toBeVisible();
    await expect(page.locator('a[href^="/rooms/"]').first()).toBeVisible();
  });

  test('[Positif] mencari dan mereset filter tanggal pada halaman /rooms', async ({ page }) => {
    const checkIn = getWibDateStr(15);
    const checkOut = getWibDateStr(17);

    await page.goto('/rooms');
    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.nth(0).fill(checkIn);
    await dateInputs.nth(1).fill(checkOut);
    await page.getByRole('button', { name: /Cek Ketersediaan/i }).click();

    await expect(page).toHaveURL(new RegExp(`check_in=${checkIn}`));
    await page.getByRole('button', { name: /Reset/i }).click();
    await expect(page).toHaveURL(/\/rooms$/);
  });

  test('[Negatif] pencarian ditolak jika tanggal check-out tidak setelah check-in', async ({
    page,
  }) => {
    const checkIn = getWibDateStr(8);
    const checkOut = getWibDateStr(6);

    await page.goto(`/rooms?check_in=${checkIn}&check_out=${checkOut}&guests=1&rooms=1`);
    await expect(page.getByText(/Tanggal check-out harus setelah tanggal check-in/i)).toBeVisible();
  });

  test('[Negatif] pencarian dengan kapasitas tamu melebihi semua kamar menampilkan kamar tidak tersedia', async ({
    page,
  }) => {
    const checkIn = getWibDateStr(12);
    const checkOut = getWibDateStr(14);

    await page.goto(`/rooms?check_in=${checkIn}&check_out=${checkOut}&guests=10&rooms=1`);
    await expect(page.getByRole('heading', { name: /Kamar Tidak Tersedia/i })).toBeVisible();
  });
});
