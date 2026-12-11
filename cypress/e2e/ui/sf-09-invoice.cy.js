import { API_URL, getWibDateStr } from '../../support/commands';

describe('UI SF-09: Unduh Invoice PDF', () => {
  let cleanupResId = '';
  let cleanupRoomId = '';
  let cleanupEmail = '';

  beforeEach(() => {
    cy.task('clearDownloads');
  });

  afterEach(() => {
    if (cleanupResId) {
      cy.task('cleanupReservation', cleanupResId);
      cleanupResId = '';
    }
    if (cleanupRoomId) {
      cy.task('cleanupRoom', cleanupRoomId);
      cleanupRoomId = '';
    }
    if (cleanupEmail) {
      cy.task('cleanupUserByEmail', cleanupEmail);
      cleanupEmail = '';
    }
  });

  it('[Positif] mengunduh file invoice PDF pada reservasi yang sudah Settlement', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-inv-ok').then((guest) => {
        cleanupEmail = guest.email;
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guest.token, {
            roomId: room.id,
            checkInDate: getWibDateStr(67),
            checkOutDate: getWibDateStr(69),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then(() => {
              cy.uiLogin(guest.email, guest.password);
              cy.location('pathname').should('eq', '/');

              cy.intercept('GET', `**/api/reservations/${booking.id}/invoice`).as('downloadInvoice');
              cy.visit(`/reservations/${booking.id}`);
              cy.contains('button', /Unduh Invoice PDF/i).click();

              cy.wait('@downloadInvoice').its('response.statusCode').should('eq', 200);
              cy.wait(800);
              cy.task('verifyDownloadedExtension', '.pdf').should('be.a', 'string');
            });
          });
        });
      });
    });
  });

  it('[Negatif] tombol unduh invoice tidak tersedia saat Pending dan API menolak akses invoice', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-inv-pending').then((guest) => {
        cleanupEmail = guest.email;
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guest.token, {
            roomId: room.id,
            checkInDate: getWibDateStr(70),
            checkOutDate: getWibDateStr(71),
          }).then((booking) => {
            cleanupResId = booking.id;

            cy.uiLogin(guest.email, guest.password);
            cy.location('pathname').should('eq', '/');

            cy.visit(`/reservations/${booking.id}`);
            cy.contains('button', /Unduh Invoice PDF/i).should('not.exist');

            cy.request({
              method: 'GET',
              url: `${API_URL}/reservations/${booking.id}/invoice`,
              headers: { Authorization: `Bearer ${guest.token}` },
              failOnStatusCode: false,
            }).then((res) => {
              expect(res.status).to.eq(400);
            });
          });
        });
      });
    });
  });
});
