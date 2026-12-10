import { test, expect } from '@playwright/test';
import { uiLogin, uniqueSuffix } from './helpers/e2e-helper';

test.describe('SF-13: CRUD Fasilitas (Admin)', () => {
  test('[Positif] admin menambah, mengubah, dan menghapus fasilitas via UI', async ({ page }) => {
    const suffix = uniqueSuffix();
    const facName = `E2E Fasilitas ${suffix}`;
    const updatedName = `E2E Fasilitas Edit ${suffix}`;

    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/facilities');

    // 1. Create
    await page.getByRole('button', { name: /Tambah Fasilitas/i }).click();
    await page.getByPlaceholder('Misal: WiFi 5G, Smart TV, Kolam Renang').fill(facName);
    await page.getByRole('button', { name: /^Tambah Fasilitas$/i }).last().click();
    await expect(page.getByText(facName).first()).toBeVisible();

    // 2. Update
    const row = page.locator('tr', { hasText: facName });
    await row.getByTitle('Edit Fasilitas').click();
    await page.getByPlaceholder('Misal: WiFi 5G, Smart TV, Kolam Renang').fill(updatedName);
    await page.getByRole('button', { name: /Simpan Perubahan/i }).click();
    await expect(page.getByText(updatedName).first()).toBeVisible();

    // 3. Delete
    const editedRow = page.locator('tr', { hasText: updatedName });
    await editedRow.getByTitle('Hapus Fasilitas').click();
    await page.getByRole('button', { name: /Ya, Hapus/i }).click();
    await expect(page.getByText(`Fasilitas "${updatedName}" berhasil dihapus`)).toBeVisible();
  });

  test('[Negatif] admin gagal menambah fasilitas dengan nama duplikat (AC)', async ({ page }) => {
    await uiLogin(page, 'admin@homestay.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/facilities');

    await page.getByRole('button', { name: /Tambah Fasilitas/i }).click();
    await page.getByPlaceholder('Misal: WiFi 5G, Smart TV, Kolam Renang').fill('AC');
    await page.getByRole('button', { name: /^Tambah Fasilitas$/i }).last().click();

    await expect(page.getByText(/sudah ada/i)).toBeVisible();
  });
});
