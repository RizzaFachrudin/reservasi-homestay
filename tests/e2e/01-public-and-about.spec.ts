import { test, expect } from '@playwright/test';

function futureDate(daysAhead: number): string {
  const dt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return dt.toISOString().split('T')[0];
}

test.describe('Public Landing, About Us, Catalog Search & Room Detail (SF-3, SF-4, SF-5)', () => {
  test('renders landing page without login, loads rooms, and has no horizontal overflow', async ({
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

    // Ensure backend rooms API loaded properly (no error banner)
    await expect(page.getByText('Gagal memuat data kamar dan fasilitas')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: /Kamar Unggulan/i })).toBeVisible();

    // Verify no horizontal overflow on desktop or mobile viewport
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth <= window.innerWidth + 2;
    });
    expect(overflow).toBe(true);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('navigates to About Us page via navbar and displays homestay info & policies', async ({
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

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth <= window.innerWidth + 2;
    });
    expect(overflow).toBe(true);
  });

  test('searches available rooms with dates & opens room detail without login (SF-4, SF-5)', async ({
    page,
  }) => {
    await page.goto('/rooms');
    await expect(page.locator('a[href^="/rooms/"]').first()).toBeVisible();

    const checkIn = futureDate(14);
    const checkOut = futureDate(16);

    const dateInputs = page.locator('input[type="date"]');
    if ((await dateInputs.count()) >= 2) {
      await dateInputs.nth(0).fill(checkIn);
      await dateInputs.nth(1).fill(checkOut);
      const searchBtn = page.getByRole('button', { name: /Cek Ketersediaan/i });
      await searchBtn.click();
    }

    await page.locator('a[href^="/rooms/"]').first().click();
    await expect(page).toHaveURL(/\/rooms\/\d+/);
    await expect(
      page.getByRole('button', { name: /Pesan Kamar \(Login Diperlukan\)/i })
    ).toBeVisible();
  });
});
