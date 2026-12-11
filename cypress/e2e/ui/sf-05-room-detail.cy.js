describe('UI SF-05: Katalog, Detail Kamar & Kalender Ketersediaan', () => {
  let tempRoomId = '';

  afterEach(() => {
    if (tempRoomId) {
      cy.task('cleanupRoom', tempRoomId);
      tempRoomId = '';
    }
  });

  it('[Positif] membuka detail kamar menampilkan info, fasilitas, dan tombol pesan', () => {
    cy.visit('/rooms');
    cy.get('a[href^="/rooms/"]').first().click();

    cy.location('pathname').should('match', /\/rooms\/\d+/);
    cy.contains(/\/ malam/i).should('be.visible');
    cy.contains('button', /Pesan Kamar \(Login Diperlukan\)/i).should('be.visible');
  });

  it('[Positif] navigasi bulan pada kalender ketersediaan di detail kamar', () => {
    cy.visit('/rooms');
    cy.get('a[href^="/rooms/"]').first().click();
    cy.location('pathname').should('match', /\/rooms\/\d+/);

    cy.get('button[title="Bulan berikutnya"]').click();
    cy.get('input[type="date"]').first().should('be.visible');
  });

  it('[Negatif] membuka detail kamar berstatus Maintenance menampilkan pesan tidak tersedia', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token }) => {
      cy.apiCreateTempRoom(token, { status: 'Maintenance', totalUnits: 1 }).then((room) => {
        tempRoomId = room.id;
        cy.visit(`/rooms/${room.id}`);
        cy.contains('h1', /Kamar Tidak Tersedia/i).should('be.visible');
      });
    });
  });
});
