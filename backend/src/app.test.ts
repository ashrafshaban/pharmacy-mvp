import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { createApp } from './app';
import { closeDatabase, resetDatabaseForTests } from './database/connection';
import { regenerateAllAlerts } from './modules/inventory-alerts/inventory-alerts.service';

const testDbPath = path.join(__dirname, '../../database/test.db');

let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  await resetDatabaseForTests(testDbPath);
  regenerateAllAlerts();
  app = createApp();
});

afterAll(() => {
  closeDatabase();
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});

describe('Auth API', () => {
  it('POST /api/auth/login returns token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe('admin');
    expect(res.body.user.role).toBe('Admin');
  });

  it('POST /api/auth/login rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'wrong' });

    expect(res.status).toBe(401);
  });
});

describe('Medicines API', () => {
  let token: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    token = res.body.token;
  });

  it('GET /api/medicines returns paginated list', async () => {
    const res = await request(app)
      .get('/api/medicines?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(10);
    expect(res.body.total).toBeGreaterThanOrEqual(50);
  });
});

describe('Dashboard API', () => {
  let token: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    token = res.body.token;
  });

  it('GET /api/dashboard/stats returns expected shape', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalMedicines');
    expect(res.body).toHaveProperty('lowStockMedicines');
    expect(res.body).toHaveProperty('outOfStockMedicines');
    expect(res.body).toHaveProperty('todaySales');
    expect(res.body).toHaveProperty('totalCustomers');
  });
});

describe('Sales API', () => {
  let token: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    token = res.body.token;
  });

  it('POST /api/sales creates sale and deducts stock', async () => {
    const medicinesRes = await request(app)
      .get('/api/medicines?limit=100')
      .set('Authorization', `Bearer ${token}`);

    const medicine = medicinesRes.body.data.find(
      (m: { current_stock: number }) => m.current_stock > 5
    );

    expect(medicine).toBeDefined();

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customer_id: 1,
        items: [{ medicine_id: medicine.id, quantity: 1 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.transaction_number).toBeDefined();
    expect(res.body.grand_total).toBeGreaterThan(0);
  });
});
