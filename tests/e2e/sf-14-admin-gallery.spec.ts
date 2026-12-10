import { test, expect } from '@playwright/test';
import {
  API_URL,
  TINY_PNG_BUFFER,
  apiCreateTempRoom,
  apiLogin,
  dbCleanupRoom,
  uiLogin,
} from './helpers/e2e-helper';

test.describe('SF-14: Galeri Foto Kamar (Admin)', () => {
  test('[Positif] admin mengunggah 2 foto PNG, menetapkan foto utama, dan menghapus foto via UI', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });

    try {
      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto(`/admin/rooms/${tempRoom.id}/gallery`);

      await page.locator('#gallery-file-input').setInputFiles([
        { name: 'foto-1.png', mimeType: 'image/png', buffer: TINY_PNG_BUFFER },
        { name: 'foto-2.png', mimeType: 'image/png', buffer: TINY_PNG_BUFFER },
      ]);
      await page.getByRole('button', { name: /Unggah Sekarang/i }).click();

      await expect(page.getByText(/Daftar Foto \(2\)/i)).toBeVisible();
      await expect(page.getByText('Foto Utama', { exact: true })).toBeVisible();

      // Set second photo as primary
      await page.getByTitle('Jadikan Foto Utama').first().click({ force: true });
      await expect(page.getByText(/Foto utama berhasil diperbarui/i)).toBeVisible();

      // Delete one photo (accept confirm dialog)
      page.once('dialog', (dialog) => dialog.accept());
      await page.getByTitle('Hapus Foto').first().click({ force: true });
      await expect(page.getByText(/Daftar Foto \(1\)/i)).toBeVisible();
    } finally {
      dbCleanupRoom(tempRoom.id);
    }
  });

  test('[Negatif] upload tanpa berkas atau file non-gambar ditolak oleh server', async ({
    page,
    request,
  }) => {
    const adminAuth = await apiLogin(request, 'admin@homestay.com', 'admin123');
    const tempRoom = await apiCreateTempRoom(request, adminAuth.token, { totalUnits: 1 });

    try {
      await uiLogin(page, 'admin@homestay.com', 'admin123');
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto(`/admin/rooms/${tempRoom.id}/gallery`);

      // UI shows empty state & no Unggah Sekarang button before files selected
      await expect(page.getByRole('button', { name: /Unggah Sekarang/i })).toHaveCount(0);

      // Server rejects upload with empty body (400) & non-image MIME
      const emptyUploadRes = await request.post(`${API_URL}/admin/rooms/${tempRoom.id}/images`, {
        headers: { Authorization: `Bearer ${adminAuth.token}` },
      });
      expect(emptyUploadRes.status()).toBe(400);

      const badMimeRes = await request.post(`${API_URL}/admin/rooms/${tempRoom.id}/images`, {
        headers: { Authorization: `Bearer ${adminAuth.token}` },
        multipart: {
          images: {
            name: 'virus.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('not-an-image'),
          },
        },
      });
      expect(badMimeRes.status()).toBeGreaterThanOrEqual(400);
    } finally {
      dbCleanupRoom(tempRoom.id);
    }
  });
});
