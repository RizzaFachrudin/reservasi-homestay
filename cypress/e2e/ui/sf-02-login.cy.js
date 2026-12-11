describe('UI SF-02: Login (Tamu & Admin) dan Redirect', () => {
  it('[Positif] login sebagai Tamu mengarahkan ke landing page', () => {
    cy.uiLogin('guest@example.com', 'guest123');
    cy.location('pathname').should('eq', '/');
  });

  it('[Positif] login sebagai Admin mengarahkan ke Dashboard Admin', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
  });

  it('[Positif] login dengan parameter redirect mengarahkan kembali ke halaman tujuan', () => {
    cy.visit('/login?redirect=%2Frooms');
    cy.get('#email').type('guest@example.com');
    cy.get('#password').type('guest123');
    cy.contains('button', /^Login$/i).click();

    cy.location('pathname').should('eq', '/rooms');
  });

  it('[Negatif] login dengan password salah menampilkan pesan error', () => {
    cy.uiLogin('guest@example.com', 'password-salah-123');
    cy.contains(/Email atau password salah/i).should('be.visible');
  });

  it('[Negatif] open redirect eksternal tidak valid diabaikan demi keamanan (BR-19)', () => {
    cy.visit('/login?redirect=//evil.example.com');
    cy.get('#email').type('guest@example.com');
    cy.get('#password').type('guest123');
    cy.contains('button', /^Login$/i).click();

    cy.location('pathname').should('eq', '/');
  });
});
