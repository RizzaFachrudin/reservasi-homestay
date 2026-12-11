import { getWibDateStr } from '../../support/commands';

describe('UI SF-15: Monitoring Reservasi Masuk (Admin)', () => {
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

  it('[Positif] admin mencari kode booking dan membuka modal detail di /admin/reservations', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(75),
            checkOutDate: getWibDateStr(77),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiGetAdminBookingCode(adminToken, booking.id).then((bookingCode) => {
              cy.uiLogin('admin@homestay.com', 'admin123');
              cy.location('pathname').should('eq', '/admin');
              cy.visit('/admin/reservations');

              cy.get('input[placeholder*="HSR-2026"]').type(bookingCode);
              cy.contains('button', /Terapkan/i).click();

              cy.contains(bookingCode).should('be.visible');
              cy.get('button[title="Lihat Detail Reservasi"]').first().click();
              cy.contains(room.name).should('be.visible');
            });
          });
        });
      });
    });
  });

  it('[Negatif] pencarian reservasi dengan kata kunci tidak cocok menampilkan state kosong', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/reservations');

    cy.get('input[placeholder*="HSR-2026"]').type('KODE-TIDAK-ADA-99999');
    cy.contains('button', /Terapkan/i).click();
    cy.contains(/Tidak ada data reservasi yang ditemukan/i).should('be.visible');
  });
});
