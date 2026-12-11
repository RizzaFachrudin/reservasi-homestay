import { getWibDateStr } from '../../support/commands';

describe('UI SF-08: Riwayat Reservasi & Tiket Check-in Digital', () => {
  let cleanupResId = '';
  let cleanupRoomId = '';
  let cleanupEmail = '';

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

  it('[Positif] riwayat reservasi dengan filter tab status dan tiket check-in digital aktif setelah lunas', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-ticket').then((guest) => {
        cleanupEmail = guest.email;
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guest.token, {
            roomId: room.id,
            checkInDate: getWibDateStr(60),
            checkOutDate: getWibDateStr(62),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then(
              (bookingCode) => {
                cy.uiLogin(guest.email, guest.password);
                cy.location('pathname').should('eq', '/');

                cy.visit('/reservations');
                cy.contains(bookingCode).should('be.visible');
                cy.contains('button', /Terkonfirmasi \/ Check-in/i).click();
                cy.contains(bookingCode).should('be.visible');

                cy.visit(`/reservations/${booking.id}`);
                cy.contains(bookingCode).should('be.visible');
                cy.contains(/Terkonfirmasi|Settlement/i).should('be.visible');
              }
            );
          });
        });
      });
    });
  });

  it('[Positif] kode booking disembunyikan selama reservasi masih berstatus Pending', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-mask').then((guest) => {
        cleanupEmail = guest.email;
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guest.token, {
            roomId: room.id,
            checkInDate: getWibDateStr(63),
            checkOutDate: getWibDateStr(64),
          }).then((booking) => {
            cleanupResId = booking.id;

            cy.uiLogin(guest.email, guest.password);
            cy.location('pathname').should('eq', '/');

            cy.visit('/reservations');
            cy.contains(/Kode Check-in Terbit Setelah Bayar/i).should('be.visible');
          });
        });
      });
    });
  });

  it('[Negatif] pengguna yang belum punya reservasi melihat pesan kosong di /reservations', () => {
    cy.apiRegisterTempGuest('cy-empty').then((freshGuest) => {
      cleanupEmail = freshGuest.email;

      cy.uiLogin(freshGuest.email, freshGuest.password);
      cy.location('pathname').should('eq', '/');

      cy.visit('/reservations');
      cy.contains('h2', /Belum Ada Riwayat Reservasi/i).should('be.visible');
    });
  });

  it('[Negatif] tamu lain dilarang melihat detail tiket reservasi milik pengguna lain', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guest1Token }) => {
        cy.apiRegisterTempGuest('cy-other-ticket').then((guest2) => {
          cleanupEmail = guest2.email;
          cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
            cleanupRoomId = room.id;
            cy.apiCreateTempBooking(guest1Token, {
              roomId: room.id,
              checkInDate: getWibDateStr(65),
              checkOutDate: getWibDateStr(66),
            }).then((booking) => {
              cleanupResId = booking.id;

              cy.uiLogin(guest2.email, guest2.password);
              cy.location('pathname').should('eq', '/');

              cy.visit(`/reservations/${booking.id}`);
              cy.contains('h1', /Reservasi Tidak Ditemukan/i).should('be.visible');
            });
          });
        });
      });
    });
  });
});
