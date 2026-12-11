import { API_URL, HEALTH_URL, getWibDateStr, uniqueSuffix } from '../../support/commands';

describe('API SF-01..SF-05 & SF-10: Auth & Public Endpoints', () => {
  const apiUrl = API_URL;
  const healthUrl = HEALTH_URL;
  const createdEmails = [];
  const createdRoomIds = [];

  after(() => {
    createdRoomIds.forEach((id) => cy.task('cleanupRoom', id));
    createdEmails.forEach((email) => cy.task('cleanupUserByEmail', email));
  });

  it('[Positif] GET /health mengembalikan status ok (200)', () => {
    cy.request('GET', healthUrl).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.status).to.eq('ok');
    });
  });

  describe('SF-01: Registrasi Akun Tamu (API)', () => {
    it('[Positif] POST /api/auth/register membuat akun Guest baru (201)', () => {
      const email = `cy-api-reg-${uniqueSuffix()}@example.com`;
      createdEmails.push(email);

      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/register`,
        body: {
          name: 'Tamu API Cypress',
          email,
          password: 'password123',
          phone: '081234567899',
        },
      }).then((res) => {
        expect(res.status).to.eq(201);
        expect(res.body.success).to.eq(true);
        expect(res.body.data.user.email).to.eq(email);
        expect(res.body.data.user.role).to.eq('Guest');
      });
    });

    it('[Negatif] POST /api/auth/register menolak email duplikat (409)', () => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/register`,
        failOnStatusCode: false,
        body: {
          name: 'Duplikat',
          email: 'guest@example.com',
          password: 'password123',
          phone: '081234567890',
        },
      }).then((res) => {
        expect(res.status).to.eq(409);
        expect(res.body.success).to.eq(false);
      });
    });

    it('[Negatif] POST /api/auth/register menolak payload tidak valid (422)', () => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/register`,
        failOnStatusCode: false,
        body: {
          name: '',
          email: 'bukan-email',
          password: '123',
          phone: 'abc',
        },
      }).then((res) => {
        expect(res.status).to.eq(422);
        expect(res.body.success).to.eq(false);
      });
    });
  });

  describe('SF-02 & SF-10: Login, /me & Logout (API)', () => {
    it('[Positif] POST /api/auth/login berhasil untuk Guest dan Admin (200)', () => {
      cy.apiLogin('guest@example.com', 'guest123').then((data) => {
        expect(data.token).to.be.a('string').and.not.be.empty;
        expect(data.user.role).to.eq('Guest');
      });

      cy.apiLogin('admin@homestay.com', 'admin123').then((data) => {
        expect(data.token).to.be.a('string').and.not.be.empty;
        expect(data.user.role).to.eq('Admin');
      });
    });

    it('[Negatif] POST /api/auth/login menolak password salah (401)', () => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/login`,
        failOnStatusCode: false,
        body: {
          email: 'guest@example.com',
          password: 'wrong-password',
        },
      }).then((res) => {
        expect(res.status).to.eq(401);
        expect(res.body.success).to.eq(false);
      });
    });

    it('[Positif] GET /api/auth/me dan POST /api/auth/logout berhasil dengan token valid (200)', () => {
      cy.apiLogin('guest@example.com', 'guest123').then(({ token }) => {
        cy.request({
          method: 'GET',
          url: `${apiUrl}/auth/me`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((meRes) => {
          expect(meRes.status).to.eq(200);
          expect(meRes.body.data.email).to.eq('guest@example.com');
        });

        cy.request({
          method: 'POST',
          url: `${apiUrl}/auth/logout`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((logoutRes) => {
          expect(logoutRes.status).to.eq(200);
        });
      });
    });

    it('[Negatif] GET /api/auth/me menolak akses tanpa token (401) dan token rusak (403)', () => {
      cy.request({
        method: 'GET',
        url: `${apiUrl}/auth/me`,
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(401);
      });

      cy.request({
        method: 'GET',
        url: `${apiUrl}/auth/me`,
        headers: { Authorization: 'Bearer invalid.jwt.token' },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(403);
      });
    });
  });

  describe('SF-03, SF-04, SF-05: Katalog, Pencarian & Detail Kamar Publik (API)', () => {
    it('[Positif & Negatif] GET /api/rooms?featured=true dan /api/facilities terbuka tanpa login serta menyembunyikan kamar Maintenance', () => {
      cy.apiLogin('admin@homestay.com', 'admin123').then(({ token }) => {
        cy.apiCreateTempRoom(token, { status: 'Maintenance', totalUnits: 1 }).then((maintRoom) => {
          createdRoomIds.push(maintRoom.id);

          cy.request('GET', `${apiUrl}/rooms?featured=true`).then((roomsRes) => {
            expect(roomsRes.status).to.eq(200);
            expect(roomsRes.body.data).to.be.an('array');
            const ids = roomsRes.body.data.map((r) => r.id);
            expect(ids).to.not.include(maintRoom.id);
          });

          cy.request('GET', `${apiUrl}/facilities`).then((facRes) => {
            expect(facRes.status).to.eq(200);
            expect(facRes.body.data.length).to.be.at.least(1);
          });
        });
      });
    });

    it('[Positif] GET /api/rooms/available memfilter berdasarkan tanggal dan kapasitas tamu (200)', () => {
      const checkIn = getWibDateStr(10);
      const checkOut = getWibDateStr(12);

      cy.request(
        'GET',
        `${apiUrl}/rooms/available?check_in=${checkIn}&check_out=${checkOut}&guests=4&rooms=1`
      ).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.data).to.be.an('array');
        res.body.data.forEach((room) => {
          expect(room.capacity).to.be.at.least(4);
        });
      });
    });

    it('[Negatif] GET /api/rooms/available menolak tanggal lampau dan check_out <= check_in (400)', () => {
      const pastDate = getWibDateStr(-5);
      const checkOut = getWibDateStr(2);

      cy.request({
        method: 'GET',
        url: `${apiUrl}/rooms/available?check_in=${pastDate}&check_out=${checkOut}&guests=1`,
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(400);
      });

      const d1 = getWibDateStr(6);
      const d2 = getWibDateStr(4);
      cy.request({
        method: 'GET',
        url: `${apiUrl}/rooms/available?check_in=${d1}&check_out=${d2}&guests=1`,
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(400);
      });
    });

    it('[Positif & Negatif] GET /api/rooms/:id & /availability mengembalikan 200 untuk kamar Available dan 404 untuk Maintenance', () => {
      cy.request('GET', `${apiUrl}/rooms/1`).then((detailRes) => {
        expect(detailRes.status).to.eq(200);
        expect(detailRes.body.data).to.have.property('totalUnits');
      });

      const month = getWibDateStr(0).slice(0, 7);
      cy.request('GET', `${apiUrl}/rooms/1/availability?month=${month}`).then((calRes) => {
        expect(calRes.status).to.eq(200);
        expect(calRes.body.data).to.have.property('bookedDates');
      });

      cy.apiLogin('admin@homestay.com', 'admin123').then(({ token }) => {
        cy.apiCreateTempRoom(token, { status: 'Maintenance', totalUnits: 1 }).then((maintRoom) => {
          createdRoomIds.push(maintRoom.id);

          cy.request({
            method: 'GET',
            url: `${apiUrl}/rooms/${maintRoom.id}`,
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(404);
          });
        });
      });
    });
  });
});
