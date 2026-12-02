import { test, expect } from '@playwright/test';

function futureDate(daysAhead: number): string {
  const dt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return dt.toISOString().split('T')[0];
}

test.describe('Auth Gate, Redirect Booking, Cancel & Logout (SF-2, SF-6, SF-8, SF-10)', () => {
  test('shows error message when logging in with invalid password (SF-2 failure)', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.locator('#email').fill('guest@example.com');
    await page.locator('#password').fill('salah-password');
    await page.getByRole('button', { name: /^Login$/i }).click();

    await expect(page.getByText(/Email atau password salah/i)).toBeVisible();
  });

  test('redirects unauthenticated user to login and back to booking, creates reservation, cancels it, and logs out', async ({
    page,
    isMobile,
  }) => {
    const checkIn = futureDate(35);
    const checkOut = futureDate(37);

    // 1. Visit first public room and choose dates while logged out
    await page.goto('/rooms');
    await page.locator('a[href^="/rooms/"]').first().click();
    await expect(page).toHaveURL(/\/rooms\/\d+/);

    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.nth(0).fill(checkIn);
    await dateInputs.nth(1).fill(checkOut);

    // 2. Click Book -> redirected to /login?redirect=/booking/... (BR-19)
    await page.getByRole('button', { name: /Pesan Kamar \(Login Diperlukan\)/i }).click();
    await expect(page).toHaveURL(/\/login\?redirect=%2Fbooking%2F/);

    // 3. Log in as Guest -> redirected back to /booking/:id with preserved dates
    await page.locator('#email').fill('guest@example.com');
    await page.locator('#password').fill('guest123');
    await page.getByRole('button', { name: /^Login$/i }).click();

    await expect(page).toHaveURL(/\/booking\/\d+/);
    expect(page.url()).toContain(`check_in=${checkIn}`);
    expect(page.url()).toContain(`check_out=${checkOut}`);

    // 4. Confirm booking -> lands on /payment/:id
    await page.getByRole('button', { name: /Konfirmasi & Lanjutkan Pembayaran/i }).click();
    await expect(page).toHaveURL(/\/payment\/\d+/);
    await expect(page.getByRole('button', { name: /Bayar Sekarang via Midtrans/i })).toBeVisible();

    // 5. Cancel reservation cleanly via UI modal so demo database remains clean
    await page.getByRole('button', { name: /Batalkan Pesanan Ini/i }).click();
    await page.getByRole('button', { name: /Ya, Batalkan Pesanan/i }).click();
    await expect(page.getByRole('link', { name: /Pesan Ulang Kamar Ini/i })).toBeVisible();

    // 6. Visit Reservations history (SF-8)
    await page.goto('/reservations');
    await expect(page).toHaveURL(/\/reservations$/);

    // 7. Logout (SF-10)
    if (isMobile) {
      await page.getByRole('button', { name: 'Buka menu' }).click();
      await page.getByRole('button', { name: /Keluar/i }).click();
    } else {
      await page.getByRole('button', { name: /Keluar/i }).click();
    }
    await expect(page).toHaveURL(/\/$/);
  });
});
