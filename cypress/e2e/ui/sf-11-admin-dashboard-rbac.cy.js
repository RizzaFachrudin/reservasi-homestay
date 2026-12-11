describe('UI SF-11: Dashboard Admin & Kontrol Hak Akses (RBAC)', () => {
  it('[Positif] admin melihat statistik okupansi, jadwal hari ini, dan pendapatan di /admin', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');

    cy.get('h1').should('be.visible');
    cy.contains(/Okupansi/i).should('be.visible');
    cy.contains(/Pendapatan/i).should('be.visible');
    cy.contains('h3', /^Reservasi Terbaru$/).should('be.visible');
  });

  it('[Negatif] tamu (Guest) yang membuka URL /admin ditolak dan dialihkan keluar', () => {
    cy.uiLogin('guest@example.com', 'guest123');
    cy.location('pathname').should('eq', '/');

    cy.visit('/admin');
    cy.location('pathname').should('not.eq', '/admin');
  });

  it('[Negatif] pengunjung belum login yang membuka /admin diarahkan ke /login', () => {
    cy.visit('/admin');
    cy.location('pathname').should('eq', '/login');
  });
});
