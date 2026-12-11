import { API_URL, TINY_PNG_BASE64, getWibDateStr, uniqueSuffix } from '../../support/commands';

describe('API SF-11..SF-17: Admin RBAC, CRUD, Gallery, Check-in/out & Reports', () => {
  const apiUrl = API_URL;
  const createdRoomIds = [];
  const createdResIds = [];
  const createdFacNames = [];

  after(() => {
    createdResIds.forEach((id) => cy.task('cleanupReservation', id));
    createdRoomIds.forEach((id) => cy.task('cleanupRoom', id));
    createdFacNames.forEach((name) => cy.task('cleanupFacilityByName', name));
  });

  it('[Negatif] Guest ditolak mengakses seluruh endpoint /api/admin/* (403)', () => {
    cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
      const endpoints = [
        '/admin/dashboard',
        '/admin/rooms',
        '/admin/facilities',
        '/admin/reservations',
        '/admin/reports/monthly',
      ];

      endpoints.forEach((ep) => {
        cy.request({
          method: 'GET',
          url: `${apiUrl}${ep}`,
          headers: { Authorization: `Bearer ${guestToken}` },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(403);
        });
      });
    });
  });

  it('[Positif & Negatif] SF-13: CRUD Fasilitas (201, 200) serta penolakan nama kosong (422) & duplikat (409)', () => {
    const facName = `CY Fac ${uniqueSuffix()}`;
    const updatedName = `${facName} Edited`;
    createdFacNames.push(facName);

    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/admin/facilities`,
        headers: { Authorization: `Bearer ${adminToken}` },
        failOnStatusCode: false,
        body: { name: '' },
      }).then((emptyRes) => {
        expect(emptyRes.status).to.eq(422);
      });

      cy.request({
        method: 'POST',
        url: `${apiUrl}/admin/facilities`,
        headers: { Authorization: `Bearer ${adminToken}` },
        failOnStatusCode: false,
        body: { name: 'AC' },
      }).then((dupRes) => {
        expect(dupRes.status).to.eq(409);
      });

      cy.request({
        method: 'POST',
        url: `${apiUrl}/admin/facilities`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { name: facName, icon: 'coffee' },
      }).then((createRes) => {
        expect(createRes.status).to.eq(201);
        const facId = createRes.body.data.id;

        cy.request({
          method: 'PUT',
          url: `${apiUrl}/admin/facilities/${facId}`,
          headers: { Authorization: `Bearer ${adminToken}` },
          body: { name: updatedName },
        }).then((updRes) => {
          expect(updRes.status).to.eq(200);
          expect(updRes.body.data.name).to.eq(updatedName);

          cy.request({
            method: 'DELETE',
            url: `${apiUrl}/admin/facilities/${facId}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((delRes) => {
            expect(delRes.status).to.eq(200);
          });
        });
      });
    });
  });

  it('[Positif & Negatif] SF-12 & SF-14: CRUD Kamar, Unit, Upload Galeri (201/200/400), Blok Hapus Aktif (409) & Soft Delete (200)', () => {
    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { totalUnits: 1 }).then((room) => {
          createdRoomIds.push(room.id);

          // Add extra unit
          cy.request({
            method: 'POST',
            url: `${apiUrl}/admin/rooms/${room.id}/units`,
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { unitNumber: `CY-${uniqueSuffix()}` },
          }).then((unitRes) => {
            expect(unitRes.status).to.eq(201);
          });

          // Upload empty -> 400
          cy.request({
            method: 'POST',
            url: `${apiUrl}/admin/rooms/${room.id}/images`,
            headers: { Authorization: `Bearer ${adminToken}` },
            failOnStatusCode: false,
          }).then((emptyImg) => {
            expect(emptyImg.status).to.eq(400);
          });

          // Upload valid PNG using fetch FormData -> 201, set primary -> 200, delete -> 200
          cy.wrap(null).then(async () => {
            const bytes = Uint8Array.from(atob(TINY_PNG_BASE64), (c) => c.charCodeAt(0));
            const formData = new FormData();
            formData.append('images', new Blob([bytes], { type: 'image/png' }), 'room.png');

            const uploadRes = await fetch(`${apiUrl}/admin/rooms/${room.id}/images`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${adminToken}` },
              body: formData,
            });
            expect(uploadRes.status).to.eq(201);
            const uploadBody = await uploadRes.json();
            const imageId = uploadBody.data[0].id;

            const primRes = await fetch(`${apiUrl}/admin/images/${imageId}/primary`, {
              method: 'PATCH',
              headers: { Authorization: `Bearer ${adminToken}` },
            });
            expect(primRes.status).to.eq(200);

            const delImg = await fetch(`${apiUrl}/admin/images/${imageId}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${adminToken}` },
            });
            expect(delImg.status).to.eq(200);
          });

          // Book room -> delete must return 409 -> cancel -> soft delete succeeds (200)
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(40),
            checkOutDate: getWibDateStr(41),
          }).then((booking) => {
            createdResIds.push(booking.id);

            cy.request({
              method: 'DELETE',
              url: `${apiUrl}/admin/rooms/${room.id}`,
              headers: { Authorization: `Bearer ${adminToken}` },
              failOnStatusCode: false,
            }).then((blockedDel) => {
              expect(blockedDel.status).to.eq(409);

              cy.request({
                method: 'POST',
                url: `${apiUrl}/reservations/${booking.id}/cancel`,
                headers: { Authorization: `Bearer ${guestToken}` },
              }).then(() => {
                cy.request({
                  method: 'DELETE',
                  url: `${apiUrl}/admin/rooms/${room.id}`,
                  headers: { Authorization: `Bearer ${adminToken}` },
                }).then((softDel) => {
                  expect(softDel.status).to.eq(200);

                  cy.request('GET', `${apiUrl}/rooms`).then((pubAfter) => {
                    expect(pubAfter.body.data.some((r) => r.id === room.id)).to.eq(false);
                  });
                });
              });
            });
          });
        });
      });
    });
  });

  it('[Positif & Negatif] SF-11, SF-15, SF-16, SF-17: Check-in/Check-out (BR-10/11), Monitoring, Dashboard & Laporan Bulanan', () => {
    const today = getWibDateStr(0);
    const tomorrow = getWibDateStr(1);

    cy.apiLogin('admin@homestay.com', 'admin123').then(({ token: adminToken }) => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token: guestToken }) => {
        cy.apiCreateTempRoom(adminToken, { pricePerNight: 450000, totalUnits: 2 }).then((room) => {
          createdRoomIds.push(room.id);

          // 1. Today's booking
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: today,
            checkOutDate: tomorrow,
          }).then((todayBooking) => {
            createdResIds.push(todayBooking.id);

            // Check-in when Pending -> 400
            cy.request({
              method: 'POST',
              url: `${apiUrl}/admin/reservations/${todayBooking.id}/check-in`,
              headers: { Authorization: `Bearer ${adminToken}` },
              failOnStatusCode: false,
            }).then((unpaidRes) => {
              expect(unpaidRes.status).to.eq(400);
            });

            // Settle today's booking
            cy.apiSettleBookingViaWebhook(adminToken, todayBooking.id, todayBooking.totalPrice).then(
              (todayCode) => {
                // Wrong lookup code -> 404
                cy.request({
                  method: 'GET',
                  url: `${apiUrl}/admin/checkin/lookup?code=HSR-NOTFOUND-999`,
                  headers: { Authorization: `Bearer ${adminToken}` },
                  failOnStatusCode: false,
                }).then((notFoundRes) => {
                  expect(notFoundRes.status).to.eq(404);
                });

                // Valid lookup -> 200 canCheckIn=true
                cy.request({
                  method: 'GET',
                  url: `${apiUrl}/admin/checkin/lookup?code=${todayCode}`,
                  headers: { Authorization: `Bearer ${adminToken}` },
                }).then((lookupRes) => {
                  expect(lookupRes.status).to.eq(200);
                  expect(lookupRes.body.data.eligibility.canCheckIn).to.eq(true);
                });

                // Check-out before check-in -> 400
                cy.request({
                  method: 'POST',
                  url: `${apiUrl}/admin/reservations/${todayBooking.id}/check-out`,
                  headers: { Authorization: `Bearer ${adminToken}` },
                  failOnStatusCode: false,
                }).then((earlyOut) => {
                  expect(earlyOut.status).to.eq(400);
                });

                // Process Check-in -> 200 Checked-in
                cy.request({
                  method: 'POST',
                  url: `${apiUrl}/admin/reservations/${todayBooking.id}/check-in`,
                  headers: { Authorization: `Bearer ${adminToken}` },
                }).then((inRes) => {
                  expect(inRes.status).to.eq(200);
                  expect(inRes.body.data.reservation.status).to.eq('Checked-in');

                  // Dashboard stats -> 200 & occupiedUnitsNow >= 1
                  cy.request({
                    method: 'GET',
                    url: `${apiUrl}/admin/dashboard`,
                    headers: { Authorization: `Bearer ${adminToken}` },
                  }).then((dashRes) => {
                    expect(dashRes.status).to.eq(200);
                    expect(dashRes.body.data.rooms.occupiedUnitsNow).to.be.at.least(1);
                    expect(dashRes.body.data.revenue.monthlyTotal).to.be.at.least(450000);
                  });

                  // Process Check-out -> 200 Completed
                  cy.request({
                    method: 'POST',
                    url: `${apiUrl}/admin/reservations/${todayBooking.id}/check-out`,
                    headers: { Authorization: `Bearer ${adminToken}` },
                  }).then((outRes) => {
                    expect(outRes.status).to.eq(200);
                    expect(outRes.body.data.reservation.status).to.eq('Completed');

                    // Admin monitoring list -> 200
                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/admin/reservations?status=Completed`,
                      headers: { Authorization: `Bearer ${adminToken}` },
                    }).then((listRes) => {
                      expect(listRes.status).to.eq(200);
                      expect(listRes.body.data.items.some((r) => r.id === todayBooking.id)).to.eq(
                        true
                      );
                    });

                    // Monthly report -> 200 & invalid month=13 -> 400
                    const [yearStr, monthStr] = today.split('-');
                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/admin/reports/monthly?month=${Number(monthStr)}&year=${Number(yearStr)}`,
                      headers: { Authorization: `Bearer ${adminToken}` },
                    }).then((repRes) => {
                      expect(repRes.status).to.eq(200);
                      expect(repRes.body.data.summary.totalRevenue).to.be.at.least(450000);
                    });

                    cy.request({
                      method: 'GET',
                      url: `${apiUrl}/admin/reports/monthly?month=13&year=2026`,
                      headers: { Authorization: `Bearer ${adminToken}` },
                      failOnStatusCode: false,
                    }).then((badRep) => {
                      expect(badRep.status).to.eq(400);
                    });
                  });
                });
              }
            );
          });

          // 2. Future booking (Confirmed) -> Check-in early rejected (400, BR-10)
          cy.apiCreateTempBooking(guestToken, {
            roomId: room.id,
            checkInDate: getWibDateStr(4),
            checkOutDate: getWibDateStr(5),
          }).then((futBooking) => {
            createdResIds.push(futBooking.id);
            cy.apiSettleBookingViaWebhook(adminToken, futBooking.id, futBooking.totalPrice).then(
              () => {
                cy.request({
                  method: 'POST',
                  url: `${apiUrl}/admin/reservations/${futBooking.id}/check-in`,
                  headers: { Authorization: `Bearer ${adminToken}` },
                  failOnStatusCode: false,
                }).then((earlyIn) => {
                  expect(earlyIn.status).to.eq(400);
                });
              }
            );
          });
        });
      });
    });
  });
});
