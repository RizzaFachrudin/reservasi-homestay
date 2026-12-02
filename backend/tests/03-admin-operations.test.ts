import request from 'supertest';
import app from '../src/server';
import prisma from '../src/config/database';
import {
  cleanupTestUploads,
  getWibDateStr,
  resetAndSeedTestDb,
  SeededTestContext,
  signMidtransWebhook,
} from './helpers/test-db';

// Valid 1x1 transparent PNG buffer for upload tests
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

describe('SF-11..SF-17: Admin Operations, RBAC, Check-in/out, Dashboard & Reports', () => {
  let ctx: SeededTestContext;
  let adminToken: string;
  let guestToken: string;

  beforeAll(async () => {
    ctx = await resetAndSeedTestDb();

    const [adminRes, guestRes] = await Promise.all([
      request(app).post('/api/auth/login').send({
        email: ctx.admin.email,
        password: ctx.admin.password,
      }),
      request(app).post('/api/auth/login').send({
        email: ctx.guest1.email,
        password: ctx.guest1.password,
      }),
    ]);

    adminToken = adminRes.body.data.token;
    guestToken = guestRes.body.data.token;
  });

  afterAll(async () => {
    cleanupTestUploads();
    await prisma.$disconnect();
  });

  it('blocks Guest from Admin endpoints with 403 (SF-11 security)', async () => {
    const endpoints = [
      '/api/admin/dashboard',
      '/api/admin/rooms',
      '/api/admin/facilities',
      '/api/admin/reservations',
      '/api/admin/reports/monthly',
    ];

    for (const ep of endpoints) {
      const res = await request(app)
        .get(ep)
        .set('Authorization', `Bearer ${guestToken}`);
      expect(res.status).toBe(403);
    }
  });

  it('supports Facility CRUD and rejects duplicate/empty names (SF-13)', async () => {
    const emptyRes = await request(app)
      .post('/api/admin/facilities')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: '' });
    expect(emptyRes.status).toBe(422);

    const dupRes = await request(app)
      .post('/api/admin/facilities')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'AC' });
    expect(dupRes.status).toBe(409);

    const createRes = await request(app)
      .post('/api/admin/facilities')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Sarapan Pagi', icon: 'coffee' });
    expect(createRes.status).toBe(201);
    const facId = createRes.body.data.id;

    const updateRes = await request(app)
      .put(`/api/admin/facilities/${facId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Sarapan Gratis' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.name).toBe('Sarapan Gratis');

    const deleteRes = await request(app)
      .delete(`/api/admin/facilities/${facId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);
  });

  it('supports Room CRUD, multi-unit, gallery upload, and soft delete rules (SF-12, SF-14)', async () => {
    const createRoom = await request(app)
      .post('/api/admin/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Garden Bungalow',
        description: 'Bungalow taman dengan teras luas',
        pricePerNight: 600000,
        capacity: 3,
        totalUnits: 2,
        unitPrefix: '40',
        facilityIds: [ctx.facilities[0].id],
      });

    expect(createRoom.status).toBe(201);
    const roomId = createRoom.body.data.id;
    expect(createRoom.body.data.totalUnits).toBe(2);

    // Add an extra unit
    const addUnitRes = await request(app)
      .post(`/api/admin/rooms/${roomId}/units`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ unitNumber: '403' });
    expect(addUnitRes.status).toBe(201);

    // SF-14: Upload PNG gallery image & set primary & delete
    const uploadRes = await request(app)
      .post(`/api/admin/rooms/${roomId}/images`)
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('images', TINY_PNG_BUFFER, { filename: 'room.png', contentType: 'image/png' });
    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.data.length).toBe(1);
    const imageId = uploadRes.body.data[0].id;

    const primaryRes = await request(app)
      .patch(`/api/admin/images/${imageId}/primary`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(primaryRes.status).toBe(200);

    // Book this room so delete must be blocked while active
    const bookingRes = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        room_id: roomId,
        check_in_date: getWibDateStr(30),
        check_out_date: getWibDateStr(31),
        guest_count: 2,
        room_count: 1,
      });
    expect(bookingRes.status).toBe(201);
    const bookingId = bookingRes.body.data.id;

    const blockedDelete = await request(app)
      .delete(`/api/admin/rooms/${roomId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(blockedDelete.status).toBe(409);

    // Cancel booking, then soft-delete room succeeds and hides from public & admin lists
    await request(app)
      .post(`/api/reservations/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${guestToken}`);

    const delImgRes = await request(app)
      .delete(`/api/admin/images/${imageId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delImgRes.status).toBe(200);

    const softDeleteRes = await request(app)
      .delete(`/api/admin/rooms/${roomId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(softDeleteRes.status).toBe(200);

    const publicRoomsAfter = await request(app).get('/api/rooms');
    expect(publicRoomsAfter.body.data.some((r: any) => r.id === roomId)).toBe(false);
  });

  it('handles Admin Reservation Monitoring, Check-in/out (BR-10/11), Dashboard & Monthly Report (SF-11, SF-15..SF-17)', async () => {
    const today = getWibDateStr(0);
    const tomorrow = getWibDateStr(1);
    const futureCheckIn = getWibDateStr(4);
    const futureCheckOut = getWibDateStr(5);

    // 1. Today's booking (for full Check-in -> Check-out & Revenue test)
    const todayBook = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        room_id: ctx.rooms.standardId,
        check_in_date: today,
        check_out_date: tomorrow,
        guest_count: 2,
        room_count: 1,
      });
    expect(todayBook.status).toBe(201);
    const todayResId = todayBook.body.data.id;

    // Cannot check-in while Pending (unpaid)
    const unpaidCheckIn = await request(app)
      .post(`/api/admin/reservations/${todayResId}/check-in`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(unpaidCheckIn.status).toBe(400);

    // Settle via webhook
    const dbToday = await prisma.reservation.findUnique({ where: { id: BigInt(todayResId) } });
    const sig = signMidtransWebhook(dbToday!.bookingCode, '200', '350000.00');
    await request(app).post('/api/payments/webhook').send({
      order_id: dbToday!.bookingCode,
      status_code: '200',
      gross_amount: '350000.00',
      signature_key: sig,
      transaction_status: 'settlement',
      payment_type: 'bank_transfer',
    });

    // 2. Future booking (Confirmed) -> Check-in must fail because date != today (BR-10)
    const futureBook = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        room_id: ctx.rooms.suiteId,
        check_in_date: futureCheckIn,
        check_out_date: futureCheckOut,
        guest_count: 2,
        room_count: 1,
      });
    const futureResId = futureBook.body.data.id;
    const dbFuture = await prisma.reservation.findUnique({ where: { id: BigInt(futureResId) } });
    const futureSig = signMidtransWebhook(dbFuture!.bookingCode, '200', '800000.00');
    await request(app).post('/api/payments/webhook').send({
      order_id: dbFuture!.bookingCode,
      status_code: '200',
      gross_amount: '800000.00',
      signature_key: futureSig,
      transaction_status: 'settlement',
    });

    const earlyCheckIn = await request(app)
      .post(`/api/admin/reservations/${futureResId}/check-in`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(earlyCheckIn.status).toBe(400);

    // SF-16: Lookup by wrong code -> 404; valid code -> 200 eligible
    const badLookup = await request(app)
      .get('/api/admin/checkin/lookup?code=HSR-NOTFOUND-999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(badLookup.status).toBe(404);

    const lookupRes = await request(app)
      .get(`/api/admin/checkin/lookup?code=${dbToday!.bookingCode}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(lookupRes.status).toBe(200);
    expect(lookupRes.body.data.eligibility.canCheckIn).toBe(true);

    // Check-out before Check-in -> 400
    const earlyCheckOut = await request(app)
      .post(`/api/admin/reservations/${todayResId}/check-out`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(earlyCheckOut.status).toBe(400);

    // Process Check-in -> Checked-in
    const checkInRes = await request(app)
      .post(`/api/admin/reservations/${todayResId}/check-in`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(checkInRes.status).toBe(200);
    expect(checkInRes.body.data.reservation.status).toBe('Checked-in');

    // SF-11: Dashboard shows 1 occupied unit now
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.rooms.occupiedUnitsNow).toBeGreaterThanOrEqual(1);
    expect(dashRes.body.data.revenue.monthlyTotal).toBeGreaterThanOrEqual(350000);

    // Process Check-out -> Completed
    const checkOutRes = await request(app)
      .post(`/api/admin/reservations/${todayResId}/check-out`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(checkOutRes.status).toBe(200);
    expect(checkOutRes.body.data.reservation.status).toBe('Completed');

    // SF-15: Admin reservations list & filter
    const listRes = await request(app)
      .get('/api/admin/reservations?status=Completed')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.some((r: any) => r.id === todayResId)).toBe(true);

    // SF-17: Monthly report for current WIB month & invalid month failure
    const [yearStr, monthStr] = today.split('-');
    const reportRes = await request(app)
      .get(`/api/admin/reports/monthly?month=${Number(monthStr)}&year=${Number(yearStr)}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(reportRes.status).toBe(200);
    expect(reportRes.body.data.summary.totalRevenue).toBeGreaterThanOrEqual(350000);

    const invalidReport = await request(app)
      .get('/api/admin/reports/monthly?month=13&year=2026')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(invalidReport.status).toBe(400);
  });
});
