import { uniqueSuffix } from '../../support/commands';

describe('UI SF-13: CRUD Fasilitas (Admin)', () => {
  let cleanupPrefix = '';

  afterEach(() => {
    if (cleanupPrefix) {
      cy.task('cleanupFacilityByName', cleanupPrefix);
      cleanupPrefix = '';
    }
  });

  it('[Positif] admin menambah, mengubah, dan menghapus fasilitas via UI', () => {
    const suffix = uniqueSuffix();
    const facName = `CY Fasilitas ${suffix}`;
    const updatedName = `CY Fasilitas Edit ${suffix}`;
    cleanupPrefix = 'CY Fasilitas';

    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/facilities');

    // 1. Create
    cy.contains('button', /Tambah Fasilitas/i).click();
    cy.get('input[placeholder="Misal: WiFi 5G, Smart TV, Kolam Renang"]').type(facName);
    cy.get('button[type="submit"]').contains(/Tambah Fasilitas/i).click();
    cy.contains('tr', facName).should('be.visible');

    // 2. Update
    cy.contains('tr', facName).find('button[title="Edit Fasilitas"]').click();
    cy.get('input[placeholder="Misal: WiFi 5G, Smart TV, Kolam Renang"]').clear().type(updatedName);
    cy.contains('button', /Simpan Perubahan/i).click();
    cy.contains('tr', updatedName).should('be.visible');

    // 3. Delete
    cy.contains('tr', updatedName).find('button[title="Hapus Fasilitas"]').click();
    cy.contains('button', /Ya, Hapus/i).click();
    cy.contains(`Fasilitas "${updatedName}" berhasil dihapus`).should('be.visible');
  });

  it('[Negatif] admin gagal menambah fasilitas dengan nama duplikat (AC)', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/facilities');

    cy.contains('button', /Tambah Fasilitas/i).click();
    cy.get('input[placeholder="Misal: WiFi 5G, Smart TV, Kolam Renang"]').type('AC');
    cy.get('button[type="submit"]').contains(/Tambah Fasilitas/i).click();

    cy.contains(/sudah ada/i).should('be.visible');
  });
});
