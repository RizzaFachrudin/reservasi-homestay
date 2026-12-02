import path from 'path';
import dotenv from 'dotenv';

process.env.NODE_ENV = 'test';

const envTestPath = path.resolve(process.cwd(), '.env.test');
dotenv.config({ path: envTestPath, override: true });

// Fallback safe defaults so tests never touch the development database
if (!process.env.DATABASE_URL || !process.env.DATABASE_URL.includes('homestay_test')) {
  process.env.DATABASE_URL = 'mysql://root:root@localhost:3306/homestay_test';
}

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-for-automated-qa';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
process.env.MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-TEST_QA_KEY';
process.env.MIDTRANS_CLIENT_KEY = process.env.MIDTRANS_CLIENT_KEY || 'SB-Mid-client-TEST_QA_KEY';
process.env.MIDTRANS_SIGNATURE_KEY = process.env.MIDTRANS_SIGNATURE_KEY || 'SB-Mid-server-TEST_QA_KEY';
process.env.MIDTRANS_IS_PRODUCTION = 'false';
process.env.PAYMENT_EXPIRY_MINUTES = process.env.PAYMENT_EXPIRY_MINUTES || '60';
process.env.UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads-test';
