import request from 'supertest';
import app from '../src/server';
import prisma from '../src/config/database';
import { getWibDateStr, resetAndSeedTestDb, SeededTestContext } from './helpers/test-db';

describe('SF-1..SF-5 & SF-10: Auth & Public Catalog/Search API', () => {
  let ctx: SeededTestContext;

  beforeAll(async () => {
    ctx = await resetAndSeedTestDb();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('GET /health returns ok status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  describe('SF-1: Guest Registration', () => {
    it('registers a new guest successfully (201)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Tamu Baru',
        email: 'tamubaru@example.com',
        password: 'password123',
        phone: '081234567899',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('tamubaru@example.com');
      expect(res.body.data.user.role).toBe('Guest');
    });

    it('rejects duplicate email registration (409)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplikat',
        email: ctx.guest1.email,
        password: 'password123',
        phone: '081234567890',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid input payload (422)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'bukan-email',
        password: '123',
        phone: 'abc',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });

  describe('SF-2 & SF-10: Login, Profile (/me), Role & Logout', () => {
    it('logs in Guest and Admin with valid credentials (200)', async () => {
      const guestRes = await request(app).post('/api/auth/login').send({
        email: ctx.guest1.email,
        password: ctx.guest1.password,
      });
      expect(guestRes.status).toBe(200);
      expect(guestRes.body.data.token).toBeTruthy();
      expect(guestRes.body.data.user.role).toBe('Guest');

      const adminRes = await request(app).post('/api/auth/login').send({
        email: ctx.admin.email,
        password: ctx.admin.password,
      });
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.data.token).toBeTruthy();
      expect(adminRes.body.data.user.role).toBe('Admin');
    });

    it('rejects wrong password (401)', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: ctx.guest1.email,
        password: 'wrong-password',
      });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('protects /api/auth/me and supports /api/auth/logout', async () => {
      const unauthRes = await request(app).get('/api/auth/me');
      expect(unauthRes.status).toBe(401);

      const badTokenRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(badTokenRes.status).toBe(403);

      const loginRes = await request(app).post('/api/auth/login').send({
        email: ctx.guest1.email,
        password: ctx.guest1.password,
      });
      const token = loginRes.body.data.token;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.email).toBe(ctx.guest1.email);

      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      expect(logoutRes.status).toBe(200);
    });
  });

  describe('SF-3, SF-4, SF-5: Public Rooms, Search & Room Detail', () => {
    it('returns public rooms and facilities without login, hiding Maintenance rooms (SF-3)', async () => {
      const [roomsRes, facilitiesRes] = await Promise.all([
        request(app).get('/api/rooms?featured=true'),
        request(app).get('/api/facilities'),
      ]);

      expect(roomsRes.status).toBe(200);
      expect(Array.isArray(roomsRes.body.data)).toBe(true);
      const ids = roomsRes.body.data.map((r: any) => r.id);
      expect(ids).toContain(ctx.rooms.standardId);
      expect(ids).toContain(ctx.rooms.suiteId);
      expect(ids).not.toContain(ctx.rooms.maintenanceId);

      expect(facilitiesRes.status).toBe(200);
      expect(facilitiesRes.body.data.length).toBeGreaterThanOrEqual(3);
    });

    it('searches available rooms by date & guest capacity (SF-4)', async () => {
      const checkIn = getWibDateStr(5);
      const checkOut = getWibDateStr(7);

      const res = await request(app).get(
        `/api/rooms/available?check_in=${checkIn}&check_out=${checkOut}&guests=3&rooms=1`
      );

      expect(res.status).toBe(200);
      const ids = res.body.data.map((r: any) => r.id);
      // Standard Cozy capacity is 2 -> filtered out for 3 guests; Suite capacity is 4 -> included
      expect(ids).not.toContain(ctx.rooms.standardId);
      expect(ids).toContain(ctx.rooms.suiteId);
    });

    it('rejects past dates and invalid check-out date range (SF-4 failure)', async () => {
      const pastDate = getWibDateStr(-5);
      const checkOut = getWibDateStr(2);

      const pastRes = await request(app).get(
        `/api/rooms/available?check_in=${pastDate}&check_out=${checkOut}&guests=1`
      );
      expect(pastRes.status).toBe(400);

      const d1 = getWibDateStr(4);
      const d2 = getWibDateStr(3);
      const invertedRes = await request(app).get(
        `/api/rooms/available?check_in=${d1}&check_out=${d2}&guests=1`
      );
      expect(invertedRes.status).toBe(400);
    });

    it('returns room detail & calendar availability and rejects Maintenance room detail (SF-5)', async () => {
      const detailRes = await request(app).get(`/api/rooms/${ctx.rooms.standardId}`);
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.data.name).toBe('Standard Cozy Room');
      expect(detailRes.body.data.totalUnits).toBe(2);

      const month = getWibDateStr(0).slice(0, 7);
      const calRes = await request(app).get(
        `/api/rooms/${ctx.rooms.standardId}/availability?month=${month}`
      );
      expect(calRes.status).toBe(200);
      expect(calRes.body.data).toBeDefined();

      const maintRes = await request(app).get(`/api/rooms/${ctx.rooms.maintenanceId}`);
      expect(maintRes.status).toBe(404);
    });
  });
});
