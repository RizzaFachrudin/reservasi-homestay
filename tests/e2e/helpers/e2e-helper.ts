import { execFileSync } from 'child_process';
import { APIRequestContext, Page, expect } from '@playwright/test';

export const API_URL = process.env.E2E_API_URL || 'http://localhost:5000/api';

export const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

export function getWibDateStr(daysOffset = 0): string {
  const wibMs = Date.now() + 7 * 60 * 60 * 1000 + daysOffset * 24 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().split('T')[0];
}

export function uniqueSuffix(): string {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export async function uiLogin(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /^Login$/i }).click();
}

export async function apiLogin(
  request: APIRequestContext,
  email: string,
  password: string
): Promise<{ token: string; user: any }> {
  const res = await request.post(`${API_URL}/auth/login`, {
    data: { email, password },
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  return body.data;
}

export async function apiRegisterTempGuest(
  request: APIRequestContext,
  prefix = 'e2e-guest'
): Promise<{ email: string; password: string; token: string; userId: string }> {
  const email = `${prefix}-${uniqueSuffix()}@example.com`;
  const password = 'password123';
  const res = await request.post(`${API_URL}/auth/register`, {
    data: {
      name: `E2E User ${prefix}`,
      email,
      password,
      phone: '081234567890',
    },
  });
  expect(res.status()).toBe(201);
  const body = await res.json();
  return {
    email,
    password,
    token: body.data.token,
    userId: body.data.user.id,
  };
}

export async function apiCreateTempRoom(
  request: APIRequestContext,
  adminToken: string,
  options?: {
    name?: string;
    pricePerNight?: number;
    capacity?: number;
    status?: 'Available' | 'Maintenance';
    totalUnits?: number;
  }
): Promise<{ id: string; name: string }> {
  const suffix = uniqueSuffix();
  const res = await request.post(`${API_URL}/admin/rooms`, {
    headers: { Authorization: `Bearer ${adminToken}` },
    data: {
      name: options?.name || `E2E Room ${suffix}`,
      description: 'Kamar sementara untuk pengujian otomatis E2E.',
      pricePerNight: options?.pricePerNight ?? 400000,
      capacity: options?.capacity ?? 2,
      status: options?.status ?? 'Available',
      totalUnits: options?.totalUnits ?? 1,
    },
  });
  expect(res.status()).toBe(201);
  const body = await res.json();
  return { id: body.data.id, name: body.data.name };
}

export async function apiCreateTempBooking(
  request: APIRequestContext,
  guestToken: string,
  params: {
    roomId: string;
    checkInDate: string;
    checkOutDate: string;
    guestCount?: number;
    roomCount?: number;
  }
): Promise<{ id: string; totalPrice: number }> {
  const res = await request.post(`${API_URL}/reservations`, {
    headers: { Authorization: `Bearer ${guestToken}` },
    data: {
      room_id: params.roomId,
      check_in_date: params.checkInDate,
      check_out_date: params.checkOutDate,
      guest_count: params.guestCount ?? 1,
      room_count: params.roomCount ?? 1,
    },
  });
  expect(res.status()).toBe(201);
  const body = await res.json();
  return {
    id: body.data.id,
    totalPrice: body.data.totalPrice,
  };
}

export async function apiGetAdminBookingCode(
  request: APIRequestContext,
  adminToken: string,
  reservationId: string
): Promise<string> {
  const res = await request.get(`${API_URL}/admin/reservations/${reservationId}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  return body.data.bookingCode;
}

function signWebhookWithBackendEnv(
  orderId: string,
  statusCode: string,
  grossAmount: string
): string {
  const script =
    "const crypto = require('crypto');" +
    "const [orderId, statusCode, grossAmount] = process.argv.slice(1);" +
    "const key = (process.env.MIDTRANS_SERVER_KEY || process.env.MIDTRANS_SIGNATURE_KEY || '').trim();" +
    "process.stdout.write(crypto.createHash('sha512').update(orderId + statusCode + grossAmount + key).digest('hex'));";

  return execFileSync(
    'docker',
    ['exec', 'homestay_backend', 'node', '-e', script, orderId, statusCode, grossAmount],
    { encoding: 'utf8' }
  ).trim();
}

export async function apiSettleBookingViaWebhook(
  request: APIRequestContext,
  adminToken: string,
  reservationId: string,
  totalPrice: number
): Promise<string> {
  const bookingCode = await apiGetAdminBookingCode(request, adminToken, reservationId);
  const grossAmount = `${Math.round(totalPrice)}.00`;
  const signatureKey = signWebhookWithBackendEnv(bookingCode, '200', grossAmount);

  const res = await request.post(`${API_URL}/payments/webhook`, {
    data: {
      order_id: bookingCode,
      status_code: '200',
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: 'settlement',
      transaction_id: `e2e-tx-${uniqueSuffix()}`,
      payment_type: 'qris',
    },
  });
  expect(res.status()).toBe(200);
  return bookingCode;
}

export async function apiCancelBooking(
  request: APIRequestContext,
  token: string,
  reservationId: string
): Promise<void> {
  await request.post(`${API_URL}/reservations/${reservationId}/cancel`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

function runMysqlCleanup(sql: string): void {
  try {
    execFileSync('docker', ['exec', 'homestay_db', 'mysql', '-uroot', '-proot', 'homestay', '-e', sql], {
      stdio: 'ignore',
    });
  } catch {
    // Ignore cleanup errors if row was already deleted
  }
}

export function dbCleanupReservation(reservationId: string): void {
  if (!/^\d+$/.test(reservationId)) return;
  runMysqlCleanup(
    `DELETE FROM payments WHERE reservation_id=${reservationId}; ` +
      `DELETE FROM reservation_units WHERE reservation_id=${reservationId}; ` +
      `DELETE FROM reservations WHERE id=${reservationId};`
  );
}

export function dbCleanupRoom(roomId: string): void {
  if (!/^\d+$/.test(roomId)) return;
  runMysqlCleanup(
    `DELETE p FROM payments p INNER JOIN reservations r ON p.reservation_id = r.id WHERE r.room_id=${roomId}; ` +
      `DELETE ru FROM reservation_units ru INNER JOIN reservations r ON ru.reservation_id = r.id WHERE r.room_id=${roomId}; ` +
      `DELETE FROM reservations WHERE room_id=${roomId}; ` +
      `DELETE FROM room_images WHERE room_id=${roomId}; ` +
      `DELETE FROM facility_room WHERE room_id=${roomId}; ` +
      `DELETE FROM room_units WHERE room_id=${roomId}; ` +
      `DELETE FROM rooms WHERE id=${roomId};`
  );
}

export function dbCleanupUserByEmail(email: string): void {
  const safeEmail = email.replace(/[^a-zA-Z0-9@._-]/g, '');
  runMysqlCleanup(
    `DELETE p FROM payments p INNER JOIN reservations r ON p.reservation_id = r.id INNER JOIN users u ON r.user_id = u.id WHERE u.email='${safeEmail}'; ` +
      `DELETE ru FROM reservation_units ru INNER JOIN reservations r ON ru.reservation_id = r.id INNER JOIN users u ON r.user_id = u.id WHERE u.email='${safeEmail}'; ` +
      `DELETE r FROM reservations r INNER JOIN users u ON r.user_id = u.id WHERE u.email='${safeEmail}'; ` +
      `DELETE FROM users WHERE email='${safeEmail}';`
  );
}
