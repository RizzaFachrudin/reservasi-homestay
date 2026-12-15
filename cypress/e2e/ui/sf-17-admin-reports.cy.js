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
            cy.apiSettleBookingViaWebhook(adminToken, booking.id, booking.totalPrice).then((bookingCode) => {
              cy.uiLogin('admin@homestay.com', 'admin123');
              cy.location('pathname').should('eq', '/admin');
              cy.visit('/admin/reports');

              cy.contains('button', /Cetak \/ Simpan PDF/i).should('be.enabled');
              cy.get('select').then(($selects) => {
                const month = String($selects.eq(0).val()).padStart(2, '0');
                const year = String($selects.eq(1).val());
                const filename = `Laporan-Homestay-Kita-${year}-${month}.csv`;
                const downloadPath = `${Cypress.config('downloadsFolder')}/${filename}`;

                cy.contains('button', /Ekspor CSV/i).should('be.enabled').click();

                // Retry reading the actual download until the browser finishes writing it.
                cy.readFile(downloadPath, 'utf8', { timeout: 15000 }).should((csv) => {
                  expect(csv).to.include('Laporan Pendapatan Bulanan Homestay Kita');
                  expect(csv).to.include('REKAP PER TIPE KAMAR');
                  expect(csv).to.include('RINCIAN TRANSAKSI SETTLEMENT');

                  const transaction = csv.split(/\r?\n/)
                    .find((line) => line.startsWith(`${bookingCode},`));
                  expect(transaction, 'transaksi pengujian di CSV').to.be.a('string');
                  expect(transaction).to.include(room.name);
                  expect(transaction).to.match(/,Settlement,550000$/);
                });
              });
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
