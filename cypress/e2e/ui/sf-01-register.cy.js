import { uniqueSuffix } from '../../support/commands';

describe('UI SF-01: Registrasi Akun Tamu', () => {
  let createdEmail = '';

  afterEach(() => {
    if (createdEmail) {
      cy.task('cleanupUserByEmail', createdEmail);
      createdEmail = '';
    }
  });

  it('[Positif] registrasi akun tamu baru berhasil lalu diarahkan ke beranda', () => {
    createdEmail = `cy-reg-${uniqueSuffix()}@example.com`;

    cy.visit('/register');
    cy.get('#name').type('Tamu Uji Cypress');
    cy.get('#email').type(createdEmail);
    cy.get('#password').type('password123');
    cy.get('#phone').type('081234567899');
    cy.contains('button', /^Daftar$/i).click();

    cy.location('pathname').should('eq', '/');
  });

  it('[Negatif] registrasi dengan email duplikat ditolak', () => {
    cy.visit('/register');
    cy.get('#name').type('Duplikat Tamu');
    cy.get('#email').type('guest@example.com');
    cy.get('#password').type('password123');
    cy.get('#phone').type('081234567890');
    cy.contains('button', /^Daftar$/i).click();

    cy.contains(/Email sudah terdaftar/i).should('be.visible');
  });

  it('[Negatif] registrasi dengan password kurang dari 8 karakter ditolak', () => {
    cy.visit('/register');
    cy.get('#name').type('Tamu Pendek');
    cy.get('#email').type(`cy-short-${uniqueSuffix()}@example.com`);
    cy.get('#password').type('12345');
    cy.get('#phone').type('081234567890');
    cy.contains('button', /^Daftar$/i).click();

    cy.contains(/Password minimal 8 karakter/i).should('be.visible');
  });
});
