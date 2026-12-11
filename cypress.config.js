const { defineConfig } = require('cypress');
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('./backend/node_modules/@prisma/client');

let prismaClient = null;
function getPrisma() {
  if (!prismaClient) {
    const dbUrl =
      process.env.CYPRESS_DATABASE_URL || 'mysql://root:root@localhost:3306/homestay';
    prismaClient = new PrismaClient({ datasources: { db: { url: dbUrl } } });
  }
  return prismaClient;
}

let cachedMidtransKey = null;
function getMidtransSecretKey() {
  if (cachedMidtransKey !== null) return cachedMidtransKey;

  const envPath = path.join(__dirname, 'backend', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^\s*MIDTRANS_SERVER_KEY\s*=\s*"?([^"\r\n]+)"?/m);
    if (match && match[1] && !match[1].includes('YOUR_KEY')) {
      cachedMidtransKey = match[1].trim();
      return cachedMidtransKey;
    }
  }

  try {
    cachedMidtransKey = execFileSync(
      'docker',
      [
        'exec',
        'homestay_backend',
        'node',
        '-e',
        "process.stdout.write((process.env.MIDTRANS_SERVER_KEY || process.env.MIDTRANS_SIGNATURE_KEY || '').trim())",
      ],
      { encoding: 'utf8' }
    ).trim();
  } catch {
    cachedMidtransKey = 'SB-Mid-server-YOUR_KEY';
  }
  return cachedMidtransKey;
}

async function runStatements(statements) {
  const prisma = getPrisma();
  for (const sql of statements) {
    try {
      await prisma.$executeRawUnsafe(sql);
    } catch {
      // Ignore cleanup errors if row was already removed
    }
  }
  return null;
}

module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 8000,
    requestTimeout: 10000,
    video: false,
    screenshotOnRunFailure: true,
    expose: {
      apiUrl: process.env.CYPRESS_API_URL || 'http://localhost:5000/api',
      healthUrl: process.env.CYPRESS_HEALTH_URL || 'http://localhost:5000/health',
    },
    setupNodeEvents(on) {
      on('task', {
        cleanupReservation(reservationId) {
          const id = String(reservationId || '');
          if (!/^\d+$/.test(id)) return null;
          return runStatements([
            `DELETE FROM payments WHERE reservation_id=${id}`,
            `DELETE FROM reservation_units WHERE reservation_id=${id}`,
            `DELETE FROM reservations WHERE id=${id}`,
          ]);
        },

        cleanupRoom(roomId) {
          const id = String(roomId || '');
          if (!/^\d+$/.test(id)) return null;
          return runStatements([
            `DELETE p FROM payments p INNER JOIN reservations r ON p.reservation_id = r.id WHERE r.room_id=${id}`,
            `DELETE ru FROM reservation_units ru INNER JOIN reservations r ON ru.reservation_id = r.id WHERE r.room_id=${id}`,
            `DELETE FROM reservations WHERE room_id=${id}`,
            `DELETE FROM room_images WHERE room_id=${id}`,
            `DELETE FROM facility_room WHERE room_id=${id}`,
            `DELETE FROM room_units WHERE room_id=${id}`,
            `DELETE FROM rooms WHERE id=${id}`,
          ]);
        },

        cleanupRoomsByPrefix(prefix) {
          const safe = String(prefix || '').replace(/[^a-zA-Z0-9 _-]/g, '');
          if (!safe) return null;
          return runStatements([
            `DELETE p FROM payments p INNER JOIN reservations res ON p.reservation_id = res.id INNER JOIN rooms r ON res.room_id = r.id WHERE r.name LIKE '${safe}%'`,
            `DELETE ru FROM reservation_units ru INNER JOIN reservations res ON ru.reservation_id = res.id INNER JOIN rooms r ON res.room_id = r.id WHERE r.name LIKE '${safe}%'`,
            `DELETE res FROM reservations res INNER JOIN rooms r ON res.room_id = r.id WHERE r.name LIKE '${safe}%'`,
            `DELETE ri FROM room_images ri INNER JOIN rooms r ON ri.room_id = r.id WHERE r.name LIKE '${safe}%'`,
            `DELETE fr FROM facility_room fr INNER JOIN rooms r ON fr.room_id = r.id WHERE r.name LIKE '${safe}%'`,
            `DELETE u FROM room_units u INNER JOIN rooms r ON u.room_id = r.id WHERE r.name LIKE '${safe}%'`,
            `DELETE FROM rooms WHERE name LIKE '${safe}%'`,
          ]);
        },

        cleanupUserByEmail(email) {
          const safeEmail = String(email || '').replace(/[^a-zA-Z0-9@._-]/g, '');
          if (!safeEmail) return null;
          return runStatements([
            `DELETE p FROM payments p INNER JOIN reservations r ON p.reservation_id = r.id INNER JOIN users u ON r.user_id = u.id WHERE u.email='${safeEmail}'`,
            `DELETE ru FROM reservation_units ru INNER JOIN reservations r ON ru.reservation_id = r.id INNER JOIN users u ON r.user_id = u.id WHERE u.email='${safeEmail}'`,
            `DELETE r FROM reservations r INNER JOIN users u ON r.user_id = u.id WHERE u.email='${safeEmail}'`,
            `DELETE FROM users WHERE email='${safeEmail}'`,
          ]);
        },

        cleanupFacilityByName(name) {
          const safe = String(name || '').replace(/[^a-zA-Z0-9 _-]/g, '');
          if (!safe) return null;
          return runStatements([
            `DELETE fr FROM facility_room fr INNER JOIN facilities f ON fr.facility_id = f.id WHERE f.name LIKE '${safe}%'`,
            `DELETE FROM facilities WHERE name LIKE '${safe}%'`,
          ]);
        },

        signMidtransWebhook({ orderId, statusCode, grossAmount }) {
          const secret = getMidtransSecretKey();
          const raw = `${orderId}${statusCode}${grossAmount}${secret}`;
          return crypto.createHash('sha512').update(raw).digest('hex');
        },

        verifyDownloadedExtension(ext) {
          const dir = path.join(__dirname, 'cypress', 'downloads');
          if (!fs.existsSync(dir)) return null;
          const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(ext));
          return files.length > 0 ? files[0] : null;
        },

        clearDownloads() {
          const dir = path.join(__dirname, 'cypress', 'downloads');
          if (fs.existsSync(dir)) {
            fs.rmSync(dir, { recursive: true, force: true });
          }
          return null;
        },
      });
    },
  },
});
