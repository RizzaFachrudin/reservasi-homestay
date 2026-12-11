import { getWibDateStr, uniqueSuffix } from '../../support/commands';

describe('UI SF-12: CRUD Kamar, Unit & Soft Delete (Admin)', () => {
  let cleanupRoomId = '';
  let cleanupPrefix = '';

  afterEach(() => {
    if (cleanupRoomId) {
      cy.task('cleanupRoom', cleanupRoomId);
      cleanupRoomId = '';
    }
    if (cleanupPrefix) {
      cy.task('cleanupRoomsByPrefix', cleanupPrefix);
      cleanupPrefix = '';
    }
  });

  it('[Positif] admin menambah, mengubah, mengelola unit, dan soft-delete kamar via UI', () => {
    const suffix = uniqueSuffix();
    const roomName = `CY Villa ${suffix}`;
    const updatedName = `CY Villa Edited ${suffix}`;
    cleanupPrefix = 'CY Villa';

    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/rooms');

    // 1. Create room
    cy.contains('button', /Tambah Kamar/i).click();
    cy.get('input[placeholder="Misal: Kamar Suite Garden View"]').type(roomName);
    cy.contains('button', /^Buat Kamar$/i).click();
    cy.contains('tr', roomName).should('be.visible');

    // 2. Manage Units: add unit "505"
    cy.contains('tr', roomName).contains('button', /Kelola Unit/i).click();
    cy.get('input[placeholder="Contoh: 303"]').type('505');
    cy.get('div.fixed').contains('button', 'Tambah').click();
    cy.contains('505').should('be.visible');
    cy.get('div.fixed').first().find('button').first().click();

    // 3. Edit room name
    cy.contains('tr', roomName).find('button[title="Edit Kamar"]').click();
    cy.get('input[placeholder="Misal: Kamar Suite Garden View"]').clear().type(updatedName);
    cy.contains('button', /Simpan Perubahan/i).click();
    cy.contains('tr', updatedName).should('be.visible');

    // 4. Soft delete room
    cy.contains('tr', updatedName).find('button[title="Hapus Kamar"]').click();
    cy.contains('button', /Ya, Hapus/i).click();
    cy.contains(`Kamar "${updatedName}" berhasil dihapus`).should('be.visible');
  });

  it('[Positif] filter status kamar Semua, Tersedia, dan Perbaikan bekerja', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/rooms');

    cy.contains('button', /^Tersedia \(/i).click();
    cy.contains('button', /^Perbaikan \(/i).click();
    cy.contains('button', /^Semua \(/i).click();
    cy.get('table').should('be.visible');
  });

  it('[Negatif] menghapus kamar yang masih memiliki reservasi aktif ditolak', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(72),
            checkOutDate: getWibDateStr(74),
          }).then(() => {
            cy.uiLogin('admin@homestay.com', 'admin123');
            cy.location('pathname').should('eq', '/admin');
            cy.visit('/admin/rooms');

            cy.contains('tr', room.name).find('button[title="Hapus Kamar"]').click();
            cy.contains('button', /Ya, Hapus/i).click();
            cy.contains(/masih memiliki reservasi aktif/i).should('be.visible');
          });
        });
      });
    });
  });
});
