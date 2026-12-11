import { API_URL, getWibDateStr } from '../../support/commands';

describe('API SF-06..SF-09: Booking, Concurrency Lock, Webhook, Cancel & PDF Invoice', () => {
  const apiUrl = API_URL;
  const createdRoomIds = [];
  const createdUserEmails = [];
  const createdResIds = [];

  after(() => {
    createdResIds.forEach((id) => cy.task('cleanupReservation', id));
    createdRoomIds.forEach((id) => cy.task('cleanupRoom', id));
    createdUserEmails.forEach((email) => cy.task('cleanupUserByEmail', email));
  });

  it('[Negatif] POST /api/reservations menolak request tanpa token login (401)', () => {
    cy.request({
      method: 'POST',
      url: `${apiUrl}/reservations`,
      failOnStatusCode: false,
      body: {
        room_id: 1,
        check_in_date: getWibDateStr(20),
        check_out_date: getWibDateStr(22),
        guest_count: 1,
        room_count: 1,
      },
    }).then((res) => {
      expect(res.status).to.eq(401);
    });
  });

  it('[Negatif] Anti-bentrok (BR-07): 2 request booking paralel untuk 1 unit tersisa -> 1 sukses (201) & 1 ditolak (409)', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-race1').then((g1) => {
        createdUserEmails.push(g1.email);
        cy.apiRegisterTempGuest('cy-race2').then((g2) => {
          createdUserEmails.push(g2.email);
          cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
            createdRoomIds.push(room.id);

            const payload = {
              room_id: room.id,
              check_in_date: getWibDateStr(25),
              check_out_date: getWibDateStr(27),
              guest_count: 1,
              room_count: 1,
            };

            cy.wrap(null).then(async () => {
              const sendReq = (token) =>
                fetch(`${apiUrl}/reservations`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify(payload),
                }).then(async (r) => ({ status: r.status, body: await r.json() }));

              const results = await Promise.all([sendReq(g1.token), sendReq(g2.token)]);
              const statuses = results.map((r) => r.status).sort((a, b) => a - b);
              expect(statuses).to.deep.equal([201, 409]);

              results.forEach((r) => {
                if (r.status === 201 && r.body?.data?.id) {
                  createdResIds.push(r.body.data.id);
                }
              });
            });
          });
        });
      });
    });
  });

  it('[Positif & Negatif] Alur lengkap Booking -> Masking bookingCode -> Webhook (invalid 401, mismatch 400, settlement 200) -> Detail/Me (403 lain) -> Invoice PDF (400 sebelum bayar, 200 sesudah)', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-flow1').then((g1) => {
        createdUserEmails.push(g1.email);
        cy.apiRegisterTempGuest('cy-flow2').then((g2) => {
          createdUserEmails.push(g2.email);
          cy.apiCreateTempRoom(adminToken, { pricePerNight: 350000, totalUnits: 1 }).then(
            (room) => {
              createdRoomIds.push(room.id);

              // 1. Create booking (Pending, bookingCode masked)
              cy.request({
                method: 'POST',
                url: `${apiUrl}/reservations`,
                headers: { Authorization: `Bearer ${g1.token}` },
                body: {
                  room_id: room.id,
                  check_in_date: getWibDateStr(30),
                  check_out_date: getWibDateStr(32),
                  guest_count: 2,
                  room_count: 1,
                },
              }).then((createRes) => {
                expect(createRes.status).to.eq(201);
                const resId = createRes.body.data.id;
                createdResIds.push(resId);
                expect(createRes.body.data.status).to.eq('Pending');
                expect(createRes.body.data.bookingCode).to.be.null;
                expect(createRes.body.data.totalPrice).to.eq(700000);

                // 2. Invoice rejected before Settlement (400)
                cy.request({
                  method: 'GET',
                  url: `${apiUrl}/reservations/${resId}/invoice`,
                  headers: { Authorization: `Bearer ${g1.token}` },
                  failOnStatusCode: false,
                }).then((invEarly) => {
                  expect(invEarly.status).to.eq(400);
                });

                // 3. Get true bookingCode as Admin & test Webhook negative/positive
                cy.apiGetAdminBookingCode(adminToken, resId).then((bookingCode) => {
                  // Invalid signature -> 401
                  cy.request({
                    method: 'POST',
                    url: `${apiUrl}/payments/webhook`,
                    failOnStatusCode: false,
                    body: {
                      order_id: bookingCode,
                      status_code: '200',
                      gross_amount: '700000.00',
                      signature_key: 'invalid-signature',
                      transaction_status: 'settlement',
                    },
                  }).then((badSig) => {
                    expect(badSig.status).to.eq(401);
                  });

                  // Amount mismatch -> 400
                  cy.task('signMidtransWebhook', {
                    orderId: bookingCode,
                    statusCode: '200',
                    grossAmount: '100000.00',
                  }).then((mismatchSig) => {
                    cy.request({
                      method: 'POST',
                      url: `${apiUrl}/payments/webhook`,
                      failOnStatusCode: false,
                      body: {
                        order_id: bookingCode,
                        status_code: '200',
                        gross_amount: '100000.00',
                        signature_key: mismatchSig,
                        transaction_status: 'settlement',
                      },
                    }).then((mismatchRes) => {
                      expect(mismatchRes.status).to.eq(400);
                    });
                  });

                  // Valid Settlement webhook -> 200 Confirmed
                  cy.apiSettleBookingViaWebhook(adminToken, resId, 700000).then(() => {
                    // 4. Guest 1 detail & /me reveal bookingCode
                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/reservations/${resId}`,
                      headers: { Authorization: `Bearer ${g1.token}` },
                    }).then((detailRes) => {
                      expect(detailRes.status).to.eq(200);
                      expect(detailRes.body.data.status).to.eq('Confirmed');
                      expect(detailRes.body.data.bookingCode).to.eq(bookingCode);
                    });

                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/reservations/me`,
                      headers: { Authorization: `Bearer ${g1.token}` },
                    }).then((meRes) => {
                      expect(meRes.status).to.eq(200);
                      expect(meRes.body.data.some((r) => r.id === resId)).to.eq(true);
                    });

                    // 5. Ownership check (BR-15): Guest 2 -> 403
                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/reservations/${resId}`,
                      headers: { Authorization: `Bearer ${g2.token}` },
                      failOnStatusCode: false,
                    }).then((otherDetail) => {
                      expect(otherDetail.status).to.eq(403);
                    });

                    // 6. Download PDF Invoice after Settlement -> 200 & %PDF
                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/reservations/${resId}/invoice`,
                      headers: { Authorization: `Bearer ${g1.token}` },
                      encoding: 'binary',
                    }).then((pdfRes) => {
                      expect(pdfRes.status).to.eq(200);
                      expect(pdfRes.headers['content-type']).to.include('application/pdf');
                      expect(pdfRes.body.slice(0, 4)).to.eq('%PDF');
                    });
                  });
                });
              });
            }
          );
        });
      });
    });
  });

  it('[Positif & Negatif] Pembatalan manual & webhook expire melepas unit kamar, serta menolak pembatalan oleh pengguna lain (403)', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiRegisterTempGuest('cy-can1').then((g1) => {
        createdUserEmails.push(g1.email);
        cy.apiRegisterTempGuest('cy-can2').then((g2) => {
          createdUserEmails.push(g2.email);
          cy.apiCreateTempRoom(adminToken, { pricePerNight: 500000, totalUnits: 1 }).then(
            (room) => {
              createdRoomIds.push(room.id);
              const checkIn = getWibDateStr(35);
              const checkOut = getWibDateStr(37);

              cy.apiCreateTempBooking(g1.token, {
                roomId: room.id,
                checkInDate: checkIn,
                checkOutDate: checkOut,
              }).then((b1) => {
                createdResIds.push(b1.id);

                // Guest 2 cannot cancel Guest 1 booking -> 403
                cy.request({
                  method: 'POST',
                  url: `${apiUrl}/reservations/${b1.id}/cancel`,
                  headers: { Authorization: `Bearer ${g2.token}` },
                  failOnStatusCode: false,
                }).then((forbiddenCancel) => {
                  expect(forbiddenCancel.status).to.eq(403);
                });

                // Guest 1 cancels -> 200 & releases unit
                cy.request({
                  method: 'POST',
                  url: `${apiUrl}/reservations/${b1.id}/cancel`,
                  headers: { Authorization: `Bearer ${g1.token}` },
                }).then((okCancel) => {
                  expect(okCancel.status).to.eq(200);
                  expect(okCancel.body.data.status).to.eq('Cancelled');

                  // Guest 2 books released unit -> webhook expire -> unit released
                  cy.apiCreateTempBooking(g2.token, {
                    roomId: room.id,
                    checkInDate: checkIn,
                    checkOutDate: checkOut,
                  }).then((b2) => {
                    createdResIds.push(b2.id);
                    cy.apiGetAdminBookingCode(adminToken, b2.id).then((code2) => {
                      cy.task('signMidtransWebhook', {
                        orderId: code2,
                        statusCode: '202',
                        grossAmount: '1000000.00',
                      }).then((expSig) => {
                        cy.request({
                          method: 'POST',
                          url: `${apiUrl}/payments/webhook`,
                          body: {
                            order_id: code2,
                            status_code: '202',
                            gross_amount: '1000000.00',
                            signature_key: expSig,
                            transaction_status: 'expire',
                          },
                        }).then((expRes) => {
                          expect(expRes.status).to.eq(200);
                          expect(expRes.body.data.reservationStatus).to.eq('Cancelled');
                          expect(expRes.body.data.paymentStatus).to.eq('Expire');
                        });
                      });
                    });
                  });
                });
              });
            }
          );
        });
      });
    });
  });
});
