describe('UI SF-03: Landing Page Publik, Navbar, Mobile & About Us', () => {
  it('[Positif] landing page publik tampil lengkap tanpa login dan responsif di desktop & mobile', () => {
    cy.visit('/');
    cy.contains('h1', /Menginap nyaman, seperti pulang ke rumah/i).should('be.visible');
    cy.contains(/Kamar Unggulan/i).should('be.visible');
    cy.contains('Gagal memuat data kamar dan fasilitas').should('not.exist');

    cy.window().then((win) => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth + 2);
    });

    cy.viewport(390, 844);
    cy.window().then((win) => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth + 2);
    });
  });

  it('[Positif] navigasi ke halaman Tentang Kami (/about) menampilkan info & kebijakan menginap', () => {
    cy.visit('/');
    cy.contains('a', 'Tentang Kami').first().click();

    cy.location('pathname').should('eq', '/about');
    cy.contains(/13:00 WIB/i).should('be.visible');
    cy.contains(/11:00.*12:00 WIB/i).should('be.visible');
  });

  it('[Positif] navbar menyesuaikan status belum login dan sudah login', () => {
    cy.visit('/');
    cy.contains('a', 'Masuk').should('be.visible');

    cy.uiLogin('guest@example.com', 'guest123');
    cy.location('pathname').should('eq', '/');
    cy.contains('button', /Keluar/i).should('be.visible');
  });

  it('[Negatif] menampilkan pesan gagal muat & tombol Muat Ulang saat API gagal lalu pulih', () => {
    cy.intercept('GET', '**/api/rooms*', {
      statusCode: 500,
      body: { success: false, message: 'Simulated backend error' },
    }).as('getRoomsFail');

    cy.visit('/');
    cy.wait('@getRoomsFail').its('response.statusCode').should('eq', 500);
    cy.contains(/Gagal memuat data kamar dan fasilitas\. Silakan coba lagi\./i).should('be.visible');
    cy.contains('button', /Muat Ulang/i).should('be.visible');

    cy.intercept('GET', '**/api/rooms*', (req) => req.continue()).as('getRoomsOk');
    cy.contains('button', /Muat Ulang/i).click();
    cy.wait('@getRoomsOk').its('response.statusCode').should('eq', 200);
    cy.contains('Gagal memuat data kamar dan fasilitas').should('not.exist');
  });
});
