import { getWibDateStr } from '../../support/commands';

describe('UI SF-07: Pembayaran Daring, Webhook Settlement & Pembatalan', () => {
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

  it('[Positif] webhook settlement mengonfirmasi pembayaran dan UI /payment menampilkan Tagihan Lunas', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(52),
            checkOutDate: getWibDateStr(54),
          }).then((booking) => {
            cleanupResId = booking.id;

            cy.uiLogin('guest@example.com', 'guest123');
            cy.location('pathname').should('eq', '/');

            cy.visit(`/payment/${booking.id}`);
            cy.contains('button', /Bayar Sekarang via Midtrans/i).should('be.visible');

            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then(
              (bookingCode) => {
                cy.reload();
                cy.contains(/Tagihan Lunas \(Settlement\)/i).should('be.visible');
                cy.contains(bookingCode).should('be.visible');
                cy.contains('button', /Unduh Invoice PDF/i).should('be.visible');
              }
            );
          });
        });
      });
    });
  });

  it('[Positif] pembatalan manual pesanan Pending melalui modal konfirmasi melepas kamar', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(55),
            checkOutDate: getWibDateStr(57),
          }).then((booking) => {
            cleanupResId = booking.id;

            cy.uiLogin('guest@example.com', 'guest123');
            cy.location('pathname').should('eq', '/');

            cy.visit(`/payment/${booking.id}`);
            cy.contains('button', /Batalkan Pesanan Ini/i).click();
            cy.contains('button', /Ya, Batalkan Pesanan/i).click();
            cy.contains('a', /Pesan Ulang Kamar Ini/i).should('be.visible');
          });
        });
      });
    });
  });

  it('[Negatif] tamu lain dilarang membuka halaman pembayaran reservasi milik pengguna lain', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guest1Token }) => {
        cy.apiRegisterTempGuest('cy-pay-other').then((guest2) => {
          cleanupEmail = guest2.email;
          cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
            cleanupRoomId = room.id;
            cy.apiCreateTempBooking(guest1Token, {
              roomId: room.id,
              checkInDate: getWibDateStr(58),
              checkOutDate: getWibDateStr(59),
            }).then((booking) => {
              cleanupResId = booking.id;

              cy.uiLogin(guest2.email, guest2.password);
              cy.location('pathname').should('eq', '/');

              cy.visit(`/payment/${booking.id}`);
              cy.contains(/tidak memiliki akses|tidak ditemukan/i).should('be.visible');
            });
          });
        });
      });
    });
  });
});
