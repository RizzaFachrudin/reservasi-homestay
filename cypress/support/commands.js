export const API_URL =
  (typeof Cypress.expose === 'function' && Cypress.expose('apiUrl')) || 'http://localhost:5000/api';
export const HEALTH_URL =
  (typeof Cypress.expose === 'function' && Cypress.expose('healthUrl')) || 'http://localhost:5000/health';

export function getWibDateStr(daysOffset = 0) {
  const wibMs = Date.now() + 7 * 60 * 60 * 1000 + daysOffset * 24 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().split('T')[0];
}

export function uniqueSuffix() {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

Cypress.Commands.add('uiLogin', (email, password) => {
  cy.visit('/login');
  cy.get('#email').clear().type(email);
  cy.get('#password').clear().type(password);
  cy.contains('button', /^Login$/i).click();
});

Cypress.Commands.add('apiLogin', (email, password) => {
  return cy
    .request({
      method: 'POST',
      url: `${API_URL}/auth/login`,
      body: { email, password },
    })
    .then((res) => {
      expect(res.status).to.eq(200);
      return res.body.data;
    });
});

Cypress.Commands.add('apiRegisterTempGuest', (prefix = 'cy-guest') => {
  const email = `${prefix}-${uniqueSuffix()}@example.com`;
  const password = 'password123';
  return cy
    .request({
      method: 'POST',
      url: `${API_URL}/auth/register`,
      body: {
        name: `Cypress User ${prefix}`,
        email,
        password,
        phone: '081234567890',
      },
    })
    .then((res) => {
      expect(res.status).to.eq(201);
      return {
        email,
        password,
        token: res.body.data.token,
        userId: res.body.data.user.id,
      };
    });
});

Cypress.Commands.add('apiCreateTempRoom', (adminToken, options = {}) => {
  const name = options.name || `CY Room ${uniqueSuffix()}`;
  return cy
    .request({
      method: 'POST',
      url: `${API_URL}/admin/rooms`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        name,
        description: 'Kamar sementara untuk automation testing Cypress.',
        pricePerNight: options.pricePerNight ?? 400000,
        capacity: options.capacity ?? 2,
        status: options.status ?? 'Available',
        totalUnits: options.totalUnits ?? 1,
      },
    })
    .then((res) => {
      expect(res.status).to.eq(201);
      return { id: res.body.data.id, name: res.body.data.name };
    });
});

Cypress.Commands.add('apiCreateTempBooking', (guestToken, params) => {
  return cy
    .request({
      method: 'POST',
      url: `${API_URL}/reservations`,
      headers: { Authorization: `Bearer ${guestToken}` },
      body: {
        room_id: params.roomId,
        check_in_date: params.checkInDate,
        check_out_date: params.checkOutDate,
        guest_count: params.guestCount ?? 1,
        room_count: params.roomCount ?? 1,
      },
    })
    .then((res) => {
      expect(res.status).to.eq(201);
      return {
        id: res.body.data.id,
        totalPrice: res.body.data.totalPrice,
      };
    });
});

Cypress.Commands.add('apiGetAdminBookingCode', (adminToken, reservationId) => {
  return cy
    .request({
      method: 'GET',
      url: `${API_URL}/admin/reservations/${reservationId}`,
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    .then((res) => {
      expect(res.status).to.eq(200);
      return res.body.data.bookingCode;
    });
});

Cypress.Commands.add('apiSettleBookingViaWebhook', (adminToken, reservationId, totalPrice) => {
  return cy.apiGetAdminBookingCode(adminToken, reservationId).then((bookingCode) => {
    const grossAmount = `${Math.round(totalPrice)}.00`;
    return cy
      .task('signMidtransWebhook', {
        orderId: bookingCode,
        statusCode: '200',
        grossAmount,
      })
      .then((signatureKey) => {
        return cy
          .request({
            method: 'POST',
            url: `${API_URL}/payments/webhook`,
            body: {
              order_id: bookingCode,
              status_code: '200',
              gross_amount: grossAmount,
              signature_key: signatureKey,
              transaction_status: 'settlement',
              transaction_id: `cy-tx-${uniqueSuffix()}`,
              payment_type: 'qris',
            },
          })
          .then((res) => {
            expect(res.status).to.eq(200);
            return bookingCode;
          });
      });
  });
});
