import { API_URL, TINY_PNG_BASE64 } from '../../support/commands';

describe('UI SF-14: Galeri Foto Kamar (Admin)', () => {
  let cleanupRoomId = '';

  afterEach(() => {
    if (cleanupRoomId) {
      cy.task('cleanupRoom', cleanupRoomId);
      cleanupRoomId = '';
    }
  });

  it('[Positif] admin mengunggah 2 foto PNG, menetapkan foto utama, dan menghapus foto via UI', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token }) => {
      cy.apiCreateTempRoom(token, { totalUnits: 1 }).then((room) => {
        cleanupRoomId = room.id;

        cy.uiLogin('admin@homestay.com', 'admin123');
        cy.location('pathname').should('eq', '/admin');
        cy.visit(`/admin/rooms/${room.id}/gallery`);

        const pngBuf = Cypress.Buffer.from(TINY_PNG_BASE64, 'base64');
        cy.get('#gallery-file-input').selectFile(
          [
            { contents: pngBuf, fileName: 'foto-1.png', mimeType: 'image/png' },
            { contents: pngBuf, fileName: 'foto-2.png', mimeType: 'image/png' },
          ],
          { force: true }
        );

        cy.contains('button', /Unggah Sekarang/i).click();
        cy.contains(/Daftar Foto \(2\)/i).should('be.visible');
        cy.contains('div.bg-amber-500', 'Foto Utama').should('be.visible');

        // Set second photo as primary
        cy.get('button[title="Jadikan Foto Utama"]').first().click({ force: true });
        cy.contains(/Foto utama berhasil diperbarui/i).should('be.visible');

        // Delete one photo
        cy.on('window:confirm', () => true);
        cy.get('button[title="Hapus Foto"]').first().click({ force: true });
        cy.contains(/Daftar Foto \(1\)/i).should('be.visible');
      });
    });
  });

  it('[Negatif] tombol unggah tersembunyi saat belum ada file dan server menolak upload kosong / non-gambar', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token }) => {
      cy.apiCreateTempRoom(token, { totalUnits: 1 }).then((room) => {
        cleanupRoomId = room.id;

        cy.uiLogin('admin@homestay.com', 'admin123');
        cy.location('pathname').should('eq', '/admin');
        cy.visit(`/admin/rooms/${room.id}/gallery`);

        cy.contains('button', /Unggah Sekarang/i).should('not.exist');

        cy.request({
          method: 'POST',
          url: `${API_URL}/admin/rooms/${room.id}/images`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false,
        }).then((emptyRes) => {
          expect(emptyRes.status).to.eq(400);
        });

        cy.wrap(null).then(async () => {
          const fd = new FormData();
          fd.append('images', new Blob(['not-an-image'], { type: 'text/plain' }), 'virus.txt');
          const res = await fetch(`${API_URL}/admin/rooms/${room.id}/images`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: fd,
          });
          expect(res.status).to.be.at.least(400);
        });
      });
    });
  });
});
