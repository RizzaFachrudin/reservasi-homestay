import { getWibDateStr } from '../../support/commands';

describe('UI SF-04: Pencarian & Ketersediaan Kamar (Publik)', () => {
  it('[Positif] mencari kamar tersedia dari form landing page tanpa login', () => {
    const checkIn = getWibDateStr(10);
    const checkOut = getWibDateStr(12);

    cy.visit('/');
    cy.get('input[type="date"]').eq(0).type(checkIn);
    cy.get('input[type="date"]').eq(1).type(checkOut);
    cy.get('form button[type="submit"]').contains('Cari').click();

    cy.location('pathname').should('eq', '/rooms');
    cy.location('search').should('include', `check_in=${checkIn}`);
    cy.contains('h1', /Kamar yang Tersedia/i).should('be.visible');
    cy.get('a[href^="/rooms/"]').first().should('be.visible');
  });

  it('[Positif] mencari dan mereset filter tanggal pada halaman /rooms', () => {
    const checkIn = getWibDateStr(15);
    const checkOut = getWibDateStr(17);

    cy.visit('/rooms');
    cy.get('input[type="date"]').eq(0).type(checkIn);
    cy.get('input[type="date"]').eq(1).type(checkOut);
    cy.contains('button', /Cek Ketersediaan/i).click();

    cy.location('search').should('include', `check_in=${checkIn}`);
    cy.contains('button', /Reset/i).click();
    cy.location('search').should('eq', '');
  });

  it('[Negatif] pencarian ditolak jika tanggal check-out tidak setelah check-in', () => {
    const checkIn = getWibDateStr(8);
    const checkOut = getWibDateStr(6);

    cy.visit(`/rooms?check_in=${checkIn}&check_out=${checkOut}&guests=1&rooms=1`);
    cy.contains(/Tanggal check-out harus setelah tanggal check-in/i).should('be.visible');
  });

  it('[Negatif] pencarian dengan kapasitas tamu melebihi semua kamar menampilkan kamar tidak tersedia', () => {
    const checkIn = getWibDateStr(12);
    const checkOut = getWibDateStr(14);

    cy.visit(`/rooms?check_in=${checkIn}&check_out=${checkOut}&guests=10&rooms=1`);
    cy.contains('h2', /Kamar Tidak Tersedia/i).should('be.visible');
  });
});
