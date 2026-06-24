import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  jwtSecret: process.env.JWT_SECRET || 'ChangeMe',
  databasePath: process.env.DATABASE_PATH || './database/pharmacy.db',
  taxRate: parseFloat(process.env.TAX_RATE || '0.10'),
  nearExpiryDays: parseInt(process.env.NEAR_EXPIRY_DAYS || '90', 10),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  schemaPath: path.join(__dirname, '../../database/schema.sql'),
  seedPath: path.join(__dirname, '../../database/seed.sql'),
};
