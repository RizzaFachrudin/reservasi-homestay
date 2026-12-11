describe('UI SF-10: Sesi Profil & Logout', () => {
  it('[Positif] tombol Keluar mengakhiri sesi dan mengarahkan pengguna ke landing page', () => {
    cy.uiLogin('guest@example.com', 'guest123');
    cy.location('pathname').should('eq', '/');

    cy.contains('button', /Keluar/i).click();
    cy.location('pathname').should('eq', '/');
    cy.contains('a', 'Masuk').should('be.visible');
  });

  it('[Negatif] token rusak atau tidak valid di localStorage membuat rute terproteksi mengarahkan ke /login', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'invalid.expired.token');
        win.localStorage.setItem(
          'user',
          JSON.stringify({ id: '999', name: 'Fake', email: 'fake@example.com', role: 'Guest' })
        );
      },
    });

    cy.visit('/reservations');
    cy.location('pathname').should('eq', '/login');
  });
});
