import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';
import { Role, RoomStatus } from '@prisma/client';
import prisma from '../../src/config/database';

export interface SeededTestContext {
  admin: { id: string; email: string; password: string };
  guest1: { id: string; email: string; password: string };
  guest2: { id: string; email: string; password: string };
  facilities: { id: string; name: string }[];
  rooms: {
    standardId: string;
    suiteId: string;
    maintenanceId: string;
  };
}

export function getWibDateStr(daysOffset = 0): string {
  const wibMs = Date.now() + 7 * 60 * 60 * 1000 + daysOffset * 24 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().split('T')[0];
}

export function signMidtransWebhook(
  orderId: string,
  statusCode: string,
  grossAmount: string
): string {
  const secret = (process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-TEST_QA_KEY').trim();
  const raw = `${orderId}${statusCode}${grossAmount}${secret}`;
  return crypto.createHash('sha512').update(raw).digest('hex');
}

export function cleanupTestUploads(): void {
  const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads-test');
  if (fs.existsSync(uploadDir)) {
    fs.rmSync(uploadDir, { recursive: true, force: true });
  }
}

export async function resetAndSeedTestDb(): Promise<SeededTestContext> {
  const dbUrl = process.env.DATABASE_URL || '';
  if (!dbUrl.includes('homestay_test')) {
    throw new Error(
      `Refusing to reset database outside homestay_test. Current DATABASE_URL=${dbUrl}`
    );
  }

  await prisma.payment.deleteMany();
  await prisma.reservationUnit.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.roomUnit.deleteMany();
  await prisma.roomImage.deleteMany();
  await prisma.facilityRoom.deleteMany();
  await prisma.room.deleteMany();
  await prisma.facility.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, guestHash] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('guest123', 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin Homestay',
      email: 'admin@homestay.com',
      phoneNumber: '+6281234567890',
      password: adminHash,
      role: Role.Admin,
    },
  });

  const guest1 = await prisma.user.create({
    data: {
      name: 'Budi Santoso',
      email: 'guest@example.com',
      phoneNumber: '+6289876543210',
      password: guestHash,
      role: Role.Guest,
    },
  });

  const guest2 = await prisma.user.create({
    data: {
      name: 'Siti Aminah',
      email: 'guest2@example.com',
      phoneNumber: '+6281122334455',
      password: guestHash,
      role: Role.Guest,
    },
  });

  const facilities = await Promise.all([
    prisma.facility.create({ data: { name: 'AC', icon: 'snowflake' } }),
    prisma.facility.create({ data: { name: 'WiFi', icon: 'wifi' } }),
    prisma.facility.create({ data: { name: 'TV', icon: 'tv' } }),
  ]);

  const standardRoom = await prisma.room.create({
    data: {
      name: 'Standard Cozy Room',
      description: 'Kamar nyaman dengan 2 unit tersedia.',
      pricePerNight: 350000,
      capacity: 2,
      status: RoomStatus.Available,
      facilities: {
        create: [{ facilityId: facilities[0].id }, { facilityId: facilities[1].id }],
      },
      units: {
        create: [{ unitNumber: '101' }, { unitNumber: '102' }],
      },
    },
  });

  const suiteRoom = await prisma.room.create({
    data: {
      name: 'Deluxe Single Suite',
      description: 'Suite eksklusif hanya 1 unit untuk uji bentrok reservasi.',
      pricePerNight: 800000,
      capacity: 4,
      status: RoomStatus.Available,
      facilities: {
        create: [{ facilityId: facilities[0].id }, { facilityId: facilities[2].id }],
      },
      units: {
        create: [{ unitNumber: '301' }],
      },
    },
  });

  const maintenanceRoom = await prisma.room.create({
    data: {
      name: 'Maintenance Room',
      description: 'Kamar sedang dalam perbaikan.',
      pricePerNight: 450000,
      capacity: 2,
      status: RoomStatus.Maintenance,
      units: {
        create: [{ unitNumber: '901', status: RoomStatus.Maintenance }],
      },
    },
  });

  return {
    admin: { id: admin.id.toString(), email: admin.email, password: 'admin123' },
    guest1: { id: guest1.id.toString(), email: guest1.email, password: 'guest123' },
    guest2: { id: guest2.id.toString(), email: guest2.email, password: 'guest123' },
    facilities: facilities.map((f) => ({ id: f.id.toString(), name: f.name })),
    rooms: {
      standardId: standardRoom.id.toString(),
      suiteId: suiteRoom.id.toString(),
      maintenanceId: maintenanceRoom.id.toString(),
    },
  };
}
