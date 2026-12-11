import { getWibDateStr } from '../../support/commands';

describe('UI SF-16: Check-in & Check-out Tamu (Admin)', () => {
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

  it('[Positif] verifikasi kode booking valid hari ini lalu proses Check-in dan Check-out via UI', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(0),
            checkOutDate: getWibDateStr(1),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then(
              (bookingCode) => {
                cy.uiLogin('admin@homestay.com', 'admin123');
                cy.location('pathname').should('eq', '/admin');
                cy.visit('/admin/checkin');

                cy.get('input[placeholder*="Ketik Kode Booking"]').type(bookingCode);
                cy.contains('button', /Verifikasi Kode/i).click();

                cy.contains(/Memenuhi Syarat Check-in Hari Ini/i).should('be.visible');
                cy.contains('button', /Konfirmasi Check-in & Serahkan Kunci/i).click();
                cy.contains(/Check-in berhasil dikonfirmasi/i).should('be.visible');

                cy.contains('button', /Proses Check-out & Selesaikan Menginap/i).click();
                cy.contains(/Check-out berhasil diproses/i).should('be.visible');
              }
            );
          });
        });
      });
    });
  });

  it('[Negatif] verifikasi kode booking yang tidak terdaftar menampilkan pesan tidak ditemukan', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/checkin');

    cy.get('input[placeholder*="Ketik Kode Booking"]').type('HSR-INVALID-9999');
    cy.contains('button', /Verifikasi Kode/i).click();
    cy.contains(/tidak ditemukan/i).should('be.visible');
  });

  it('[Negatif] reservasi berstatus Pending (belum bayar) tidak diizinkan Check-in', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(0),
            checkOutDate: getWibDateStr(1),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiGetAdminBookingCode(adminToken, booking.id).then((bookingCode) => {
              cy.uiLogin('admin@homestay.com', 'admin123');
              cy.location('pathname').should('eq', '/admin');
              cy.visit('/admin/checkin');

              cy.get('input[placeholder*="Ketik Kode Booking"]').type(bookingCode);
              cy.contains('button', /Verifikasi Kode/i).click();

              cy.contains('button', /Check-in Tidak Tersedia/i).should('be.disabled');
              cy.contains(/belum lunas/i).should('be.visible');
            });
          });
        });
      });
    });
  });

  it('[Negatif] reservasi Confirmed dengan tanggal Check-in mendatang ditolak Check-in hari ini (BR-10)', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(5),
            checkOutDate: getWibDateStr(6),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then(
              (bookingCode) => {
                cy.uiLogin('admin@homestay.com', 'admin123');
                cy.location('pathname').should('eq', '/admin');
                cy.visit('/admin/checkin');

                cy.get('input[placeholder*="Ketik Kode Booking"]').type(bookingCode);
                cy.contains('button', /Verifikasi Kode/i).click();

                cy.contains('button', /Check-in Tidak Tersedia/i).should('be.disabled');
                cy.contains(/Belum memasuki jadwal Check-in/i).should('be.visible');
              }
            );
          });
        });
      });
    });
  });
});
