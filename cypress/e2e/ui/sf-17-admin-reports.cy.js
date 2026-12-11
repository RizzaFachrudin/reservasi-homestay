import { getWibDateStr } from '../../support/commands';

describe('UI SF-17: Laporan Pendapatan Bulanan (Admin)', () => {
  let cleanupResId = '';
  let cleanupRoomId = '';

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
  });

  it('[Positif] admin melihat rekap pendapatan bulanan dan mengekspor laporan CSV', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { pricePerNight: 550000, totalUnits: 1 }).then((room) => {
          cleanupRoomId = room.id;
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(0),
            checkOutDate: getWibDateStr(1),
          }).then((booking) => {
            cleanupResId = booking.id;
            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then(() => {
              cy.uiLogin('admin@homestay.com', 'admin123');
              cy.location('pathname').should('eq', '/admin');
              cy.visit('/admin/reports');

              cy.contains('button', /Cetak \/ Simpan PDF/i).should('be.enabled');
              cy.contains('button', /Ekspor CSV/i).should('be.enabled').click();
              cy.task('verifyDownloadedExtension', '.csv').should('be.a', 'string');
            });
          });
        });
      });
    });
  });

  it('[Negatif] memilih periode bulan tanpa transaksi lunas menampilkan pesan belum ada data', () => {
    cy.uiLogin('admin@homestay.com', 'admin123');
    cy.location('pathname').should('eq', '/admin');
    cy.visit('/admin/reports');

    const pastYear = String(new Date().getFullYear() - 2);
    cy.get('select').eq(0).select('1');
    cy.get('select').eq(1).select(pastYear);

    cy.contains('h3', /Tidak ada data pada periode yang dipilih/i).should('be.visible');
    cy.contains('button', /Ekspor CSV/i).should('be.disabled');
  });
});
