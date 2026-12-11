import { getWibDateStr } from '../../support/commands';

describe('UI SF-06: Pemesanan Kamar, Login Gate & Anti-Bentrok', () => {
  let cleanupResId = '';
  let cleanupRoomId = '';

  afterEach(() => {
    if (cleanupResId) {
      cy.task('cleanupReservation', cleanupResId);
      cleanupResId = '';
    }
    if (cleanupRoomId) {
      cy.task('cleanupRoom', cleanupRoomId);
      cleanupRoomId = '';
    }
  });

  it('[Positif] alur login gate redirect booking -> konfirmasi pemesanan -> halaman pembayaran', () => {
    const checkIn = getWibDateStr(40);
    const checkOut = getWibDateStr(42);

    cy.visit('/rooms');
    cy.get('a[href^="/rooms/"]').first().click();
    cy.location('pathname').should('match', /\/rooms\/\d+/);

    cy.get('input[type="date"]').eq(0).type(checkIn);
    cy.get('input[type="date"]').eq(1).type(checkOut);
    cy.contains('button', /Pesan Kamar \(Login Diperlukan\)/i).click();

    cy.location('pathname').should('eq', '/login');
    cy.location('search').should('include', 'redirect=%2Fbooking%2F');

    cy.get('#email').type('guest@example.com');
    cy.get('#password').type('guest123');
    cy.contains('button', /^Login$/i).click();

    cy.location('pathname').should('match', /\/booking\/\d+/);
    cy.location('search').should('include', `check_in=${checkIn}`);

    cy.contains('button', /Konfirmasi & Lanjutkan Pembayaran/i).click();
    cy.location('pathname')
      .should('match', /\/payment\/(\d+)/)
      .then((pathname) => {
        cleanupResId = pathname.split('/').pop() || '';
      });
    cy.contains('button', /Bayar Sekarang via Midtrans/i).should('be.visible');
  });

  it('[Positif] halaman /booking menghitung otomatis durasi menginap dan total pembayaran', () => {
    const checkIn = getWibDateStr(43);
    const checkOut = getWibDateStr(46);

    cy.uiLogin('guest@example.com', 'guest123');
    cy.location('pathname').should('eq', '/');

    cy.visit(`/booking/1?check_in=${checkIn}&check_out=${checkOut}&guests=1&rooms=1`);
    cy.contains('span', '3 Malam').should('be.visible');
    cy.contains(/Total Pembayaran/i).should('be.visible');
  });

  it('[Negatif] mengakses URL /booking/:roomId tanpa login diarahkan ke /login', () => {
    cy.visit('/booking/1');
    cy.location('pathname').should('eq', '/login');
  });

  it('[Negatif] memesan kamar saat unit sudah penuh di tanggal sama ditolak (409)', () => {
    const checkIn = getWibDateStr(48);
    const checkOut = getWibDateStr(50);

    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: checkIn,
            checkOutDate: checkOut,
          }).then(() => {
            cy.uiLogin('guest@example.com', 'guest123');
            cy.location('pathname').should('eq', '/');

            cy.visit(
              `/booking/${room.id}?check_in=${checkIn}&check_out=${checkOut}&guests=1&rooms=1`
            );
            cy.contains('button', /Konfirmasi & Lanjutkan Pembayaran/i).click();
            cy.contains('h2', /Kamar Tidak Lagi Tersedia/i).should('be.visible');
          });
        });
      });
    });
  });
});
