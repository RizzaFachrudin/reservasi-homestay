import request from 'supertest';
import midtransClient from 'midtrans-client';
import app from '../src/server';
import prisma from '../src/config/database';
import { expireOverdueReservations } from '../src/jobs/expire-reservations.job';
import {
  getWibDateStr,
  resetAndSeedTestDb,
  SeededTestContext,
  signMidtransWebhook,
} from './helpers/test-db';

describe('SF-6..SF-9: Booking, Concurrency Lock, Payment Webhook, Cancel, Expire & PDF Invoice', () => {
  let ctx: SeededTestContext;
  let guest1Token: string;
  let guest2Token: string;

  beforeAll(async () => {
    ctx = await resetAndSeedTestDb();

    const [g1, g2] = await Promise.all([
      request(app).post('/api/auth/login').send({
        email: ctx.guest1.email,
        password: ctx.guest1.password,
      }),
      request(app).post('/api/auth/login').send({
        email: ctx.guest2.email,
        password: ctx.guest2.password,
      }),
    ]);

    guest1Token = g1.body.data.token;
    guest2Token = g2.body.data.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('rejects unauthenticated booking request with 401 (SF-6 failure)', async () => {
    const res = await request(app).post('/api/reservations').send({
      room_id: ctx.rooms.suiteId,
      check_in_date: getWibDateStr(10),
      check_out_date: getWibDateStr(12),
      guest_count: 2,
      room_count: 1,
    });
    expect(res.status).toBe(401);
  });

  it('prevents double booking under concurrent requests via row lock (SF-6 & BR-07 -> 409)', async () => {
    const checkIn = getWibDateStr(15);
    const checkOut = getWibDateStr(17);

    const payload = {
      room_id: ctx.rooms.suiteId, // only 1 unit available (301)
      check_in_date: checkIn,
      check_out_date: checkOut,
      guest_count: 2,
      room_count: 1,
    };

    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${guest1Token}`)
        .send(payload),
      request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${guest2Token}`)
        .send(payload),
    ]);

    const statuses = [res1.status, res2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);
  });

  it('completes booking -> Snap pay -> webhook Settlement -> PDF invoice -> ownership protection (SF-6..SF-9)', async () => {
    const createTransactionMock = jest.fn().mockResolvedValue({
      token: 'mock-snap-token-123',
      redirect_url: 'https://app.sandbox.midtrans.com/snap/v4/vtweb/mock-snap-token-123',
    });
    jest.spyOn(midtransClient, 'Snap').mockImplementation(
      () => ({ createTransaction: createTransactionMock } as any)
    );

    const checkIn = getWibDateStr(20);
    const checkOut = getWibDateStr(22); // 2 nights

    const createRes = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guest1Token}`)
      .send({
        room_id: ctx.rooms.standardId,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guest_count: 2,
        room_count: 1,
      });

    expect(createRes.status).toBe(201);
    const reservationId = createRes.body.data.id;
    expect(createRes.body.data.status).toBe('Pending');
    // Booking code is masked for Guest while Pending
    expect(createRes.body.data.bookingCode).toBeNull();
    expect(createRes.body.data.totalPrice).toBe(700000);

    // SF-9 failure: Invoice cannot be downloaded before Settlement
    const invoiceBeforePay = await request(app)
      .get(`/api/reservations/${reservationId}/invoice`)
      .set('Authorization', `Bearer ${guest1Token}`);
    expect(invoiceBeforePay.status).toBe(400);

    // SF-7: Create & reuse Snap transaction
    const payRes1 = await request(app)
      .post(`/api/reservations/${reservationId}/pay`)
      .set('Authorization', `Bearer ${guest1Token}`);
    expect(payRes1.status).toBe(200);
    expect(payRes1.body.data.snapToken).toBe('mock-snap-token-123');
    expect(payRes1.body.data.reused).toBe(false);
    const bookingCode = payRes1.body.data.bookingCode;
    expect(bookingCode).toBeTruthy();

    const payRes2 = await request(app)
      .post(`/api/reservations/${reservationId}/pay`)
      .set('Authorization', `Bearer ${guest1Token}`);
    expect(payRes2.status).toBe(200);
    expect(payRes2.body.data.reused).toBe(true);
    expect(createTransactionMock).toHaveBeenCalledTimes(1);

    // BR-09 failure: Invalid webhook signature -> 401
    const badSigRes = await request(app).post('/api/payments/webhook').send({
      order_id: bookingCode,
      status_code: '200',
      gross_amount: '700000.00',
      signature_key: 'invalid-signature',
      transaction_status: 'settlement',
    });
    expect(badSigRes.status).toBe(401);

    // Amount mismatch -> 400
    const badAmountSig = signMidtransWebhook(bookingCode, '200', '100000.00');
    const badAmountRes = await request(app).post('/api/payments/webhook').send({
      order_id: bookingCode,
      status_code: '200',
      gross_amount: '100000.00',
      signature_key: badAmountSig,
      transaction_status: 'settlement',
    });
    expect(badAmountRes.status).toBe(400);

    // Valid Settlement webhook -> Confirmed & Settlement
    const validSig = signMidtransWebhook(bookingCode, '200', '700000.00');
    const webhookRes = await request(app).post('/api/payments/webhook').send({
      order_id: bookingCode,
      status_code: '200',
      gross_amount: '700000.00',
      signature_key: validSig,
      transaction_status: 'settlement',
      transaction_id: 'midtrans-tx-999',
      payment_type: 'qris',
    });
    expect(webhookRes.status).toBe(200);
    expect(webhookRes.body.data.reservationStatus).toBe('Confirmed');
    expect(webhookRes.body.data.paymentStatus).toBe('Settlement');

    // SF-8: Guest can now see bookingCode & room unit in detail and history
    const detailRes = await request(app)
      .get(`/api/reservations/${reservationId}`)
      .set('Authorization', `Bearer ${guest1Token}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.status).toBe('Confirmed');
    expect(detailRes.body.data.bookingCode).toBe(bookingCode);
    expect(detailRes.body.data.units.length).toBe(1);

    const meRes = await request(app)
      .get('/api/reservations/me')
      .set('Authorization', `Bearer ${guest1Token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.some((r: any) => r.id === reservationId)).toBe(true);

    // Ownership check (BR-15): Another guest gets 403
    const forbiddenDetail = await request(app)
      .get(`/api/reservations/${reservationId}`)
      .set('Authorization', `Bearer ${guest2Token}`);
    expect(forbiddenDetail.status).toBe(403);

    // SF-9: Guest can download PDF invoice after Settlement
    const invoiceRes = await request(app)
      .get(`/api/reservations/${reservationId}/invoice`)
      .set('Authorization', `Bearer ${guest1Token}`)
      .buffer(true);
    expect(invoiceRes.status).toBe(200);
    expect(invoiceRes.headers['content-type']).toContain('application/pdf');
    expect(Buffer.isBuffer(invoiceRes.body)).toBe(true);
    expect(invoiceRes.body.slice(0, 4).toString()).toBe('%PDF');

    jest.restoreAllMocks();
  });

  it('releases room units on manual cancel, webhook cancel/expire, and auto-expire job (SF-7 & BR-08)', async () => {
    const checkIn = getWibDateStr(25);
    const checkOut = getWibDateStr(27);

    // 1. Book the single suite unit and cancel manually
    const resA = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guest1Token}`)
      .send({
        room_id: ctx.rooms.suiteId,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guest_count: 2,
        room_count: 1,
      });
    expect(resA.status).toBe(201);
    const resAId = resA.body.data.id;

    // Guest 2 cannot cancel Guest 1 reservation
    const forbiddenCancel = await request(app)
      .post(`/api/reservations/${resAId}/cancel`)
      .set('Authorization', `Bearer ${guest2Token}`);
    expect(forbiddenCancel.status).toBe(403);

    const cancelRes = await request(app)
      .post(`/api/reservations/${resAId}/cancel`)
      .set('Authorization', `Bearer ${guest1Token}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.status).toBe('Cancelled');

    // 2. Unit is free again; Guest 2 books it, then webhook sends expire
    const resB = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guest2Token}`)
      .send({
        room_id: ctx.rooms.suiteId,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guest_count: 2,
        room_count: 1,
      });
    expect(resB.status).toBe(201);
    const resBId = resB.body.data.id;

    const dbResB = await prisma.reservation.findUnique({ where: { id: BigInt(resBId) } });
    expect(dbResB).not.toBeNull();
    const expireSig = signMidtransWebhook(dbResB!.bookingCode, '202', '1600000.00');
    const webhookExpire = await request(app).post('/api/payments/webhook').send({
      order_id: dbResB!.bookingCode,
      status_code: '202',
      gross_amount: '1600000.00',
      signature_key: expireSig,
      transaction_status: 'expire',
    });
    expect(webhookExpire.status).toBe(200);
    expect(webhookExpire.body.data.reservationStatus).toBe('Cancelled');
    expect(webhookExpire.body.data.paymentStatus).toBe('Expire');

    // 3. Unit is free again; Guest 1 books it, backdate createdAt -> auto-expire job cancels it
    const resC = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${guest1Token}`)
      .send({
        room_id: ctx.rooms.suiteId,
        check_in_date: checkIn,
        check_out_date: checkOut,
        guest_count: 2,
        room_count: 1,
      });
    expect(resC.status).toBe(201);
    const resCId = resC.body.data.id;

    await prisma.reservation.update({
      where: { id: BigInt(resCId) },
      data: { createdAt: new Date(Date.now() - 90 * 60 * 1000) },
    });

    const expiredCount = await expireOverdueReservations();
    expect(expiredCount).toBeGreaterThanOrEqual(1);

    const dbResC = await prisma.reservation.findUnique({
      where: { id: BigInt(resCId) },
      include: { payment: true },
    });
    expect(dbResC?.status).toBe('Cancelled');
    expect(dbResC?.payment?.status).toBe('Expire');
  });
});
