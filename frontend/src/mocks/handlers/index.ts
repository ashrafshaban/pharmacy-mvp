import { http, HttpResponse, delay } from 'msw';
import { appConfig } from '@/app/config';
import {
  mockUsers,
  categories,
  medicines,
  customers,
  sales,
  inventoryAlerts,
  alertSettings,
  regenerateMockAlerts,
  paginate,
  getNextCategoryId,
  getNextMedicineId,
  getNextCustomerId,
  getNextSaleId,
} from '../data/store';
import type { Medicine, Category, Customer } from '@/shared/types';

const base = appConfig.apiUrl;

function unauthorized() {
  return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
}

function checkAuth(request: Request) {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer mock-token-')) return null;
  const username = auth.replace('Bearer mock-token-', '');
  return mockUsers.find((u) => u.username === username) || null;
}

export const handlers = [
  http.post(`${base}/auth/login`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as { username: string; password: string };
    const user = mockUsers.find((u) => u.username === body.username && u.password === body.password);
    if (!user) return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    const { password: _, ...safeUser } = user;
    return HttpResponse.json({ token: `mock-token-${user.username}`, user: safeUser });
  }),

  http.get(`${base}/auth/me`, async ({ request }) => {
    await delay(200);
    const user = checkAuth(request);
    if (!user) return unauthorized();
    const { password: _, ...safeUser } = user;
    return HttpResponse.json(safeUser);
  }),

  http.get(`${base}/categories`, async ({ request }) => {
    await delay(250);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 10);
    const search = url.searchParams.get('search') || '';
    let items = [...categories];
    if (search) {
      const s = search.toLowerCase();
      items = items.filter((c) => c.name.toLowerCase().includes(s) || c.description?.toLowerCase().includes(s));
    }
    return HttpResponse.json(paginate(items, page, limit));
  }),

  http.get(`${base}/categories/all`, async ({ request }) => {
    await delay(200);
    if (!checkAuth(request)) return unauthorized();
    return HttpResponse.json(categories);
  }),

  http.post(`${base}/categories`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const body = (await request.json()) as Partial<Category>;
    const cat: Category = {
      id: getNextCategoryId(),
      name: body.name!,
      description: body.description || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    categories.push(cat);
    return HttpResponse.json(cat, { status: 201 });
  }),

  http.put(`${base}/categories/:id`, async ({ request, params }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const id = Number(params.id);
    const idx = categories.findIndex((c) => c.id === id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const body = (await request.json()) as Partial<Category>;
    categories[idx] = { ...categories[idx], ...body, updated_at: new Date().toISOString() };
    return HttpResponse.json(categories[idx]);
  }),

  http.delete(`${base}/categories/:id`, async ({ request, params }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const id = Number(params.id);
    const idx = categories.findIndex((c) => c.id === id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    categories.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${base}/medicines`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 10);
    const search = url.searchParams.get('search') || '';
    const categoryId = url.searchParams.get('categoryId');
    const status = url.searchParams.get('status');
    let items = [...medicines];
    if (search) {
      const s = search.toLowerCase();
      items = items.filter(
        (m) => m.name.toLowerCase().includes(s) || m.sku.toLowerCase().includes(s) || m.generic_name?.toLowerCase().includes(s)
      );
    }
    if (categoryId) items = items.filter((m) => m.category_id === Number(categoryId));
    if (status) items = items.filter((m) => m.status === status);
    return HttpResponse.json(paginate(items, page, limit));
  }),

  http.get(`${base}/medicines/:id`, async ({ request, params }) => {
    await delay(200);
    if (!checkAuth(request)) return unauthorized();
    const med = medicines.find((m) => m.id === Number(params.id));
    if (!med) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(med);
  }),

  http.post(`${base}/medicines`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const body = (await request.json()) as Partial<Medicine>;
    const cat = categories.find((c) => c.id === body.category_id);
    const med: Medicine = {
      id: getNextMedicineId(),
      sku: body.sku!,
      name: body.name!,
      generic_name: body.generic_name || null,
      category_id: body.category_id!,
      category_name: cat?.name,
      manufacturer: body.manufacturer || null,
      batch_number: body.batch_number || null,
      expiry_date: body.expiry_date!,
      purchase_price: body.purchase_price!,
      selling_price: body.selling_price!,
      current_stock: body.current_stock ?? 0,
      reorder_level: body.reorder_level ?? 10,
      prescription_required: body.prescription_required ? 1 : 0,
      status: body.status || 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    medicines.push(med);
    regenerateMockAlerts();
    return HttpResponse.json(med, { status: 201 });
  }),

  http.put(`${base}/medicines/:id`, async ({ request, params }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const id = Number(params.id);
    const idx = medicines.findIndex((m) => m.id === id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const body = (await request.json()) as Partial<Medicine>;
    medicines[idx] = { ...medicines[idx], ...body, updated_at: new Date().toISOString() };
    regenerateMockAlerts();
    return HttpResponse.json(medicines[idx]);
  }),

  http.delete(`${base}/medicines/:id`, async ({ request, params }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const id = Number(params.id);
    const idx = medicines.findIndex((m) => m.id === id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    medicines.splice(idx, 1);
    regenerateMockAlerts();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${base}/customers`, async ({ request }) => {
    await delay(250);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 10);
    const search = url.searchParams.get('search') || '';
    let items = [...customers];
    if (search) {
      const s = search.toLowerCase();
      items = items.filter(
        (c) => c.name.toLowerCase().includes(s) || c.mobile?.includes(s) || c.email?.toLowerCase().includes(s)
      );
    }
    return HttpResponse.json(paginate(items, page, limit));
  }),

  http.post(`${base}/customers`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const body = (await request.json()) as Partial<Customer>;
    const customer: Customer = {
      id: getNextCustomerId(),
      name: body.name!,
      mobile: body.mobile || null,
      email: body.email || null,
      address: body.address || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    customers.push(customer);
    return HttpResponse.json(customer, { status: 201 });
  }),

  http.put(`${base}/customers/:id`, async ({ request, params }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const id = Number(params.id);
    const idx = customers.findIndex((c) => c.id === id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const body = (await request.json()) as Partial<Customer>;
    customers[idx] = { ...customers[idx], ...body, updated_at: new Date().toISOString() };
    return HttpResponse.json(customers[idx]);
  }),

  http.delete(`${base}/customers/:id`, async ({ request, params }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const id = Number(params.id);
    const idx = customers.findIndex((c) => c.id === id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    customers.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${base}/sales`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 10);
    const sorted = [...sales].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return HttpResponse.json(paginate(sorted, page, limit));
  }),

  http.post(`${base}/sales`, async ({ request }) => {
    await delay(400);
    const user = checkAuth(request);
    if (!user) return unauthorized();
    const body = (await request.json()) as { customer_id?: number; items: { medicine_id: number; quantity: number }[] };
    let subtotal = 0;
    const items = [];
    for (const item of body.items) {
      const med = medicines.find((m) => m.id === item.medicine_id);
      if (!med) return HttpResponse.json({ message: 'Medicine not found' }, { status: 400 });
      if (med.current_stock < item.quantity) {
        return HttpResponse.json({ message: `Insufficient stock for ${med.name}` }, { status: 400 });
      }
      const lineTotal = med.selling_price * item.quantity;
      subtotal += lineTotal;
      med.current_stock -= item.quantity;
      items.push({
        medicine_id: med.id,
        medicine_name: med.name,
        quantity: item.quantity,
        unit_price: med.selling_price,
        line_total: lineTotal,
      });
    }
    const tax = Math.round(subtotal * alertSettings.tax_rate * 100) / 100;
    const grandTotal = Math.round((subtotal + tax) * 100) / 100;
    const sale = {
      id: getNextSaleId(),
      transaction_number: `TXN-${Date.now()}`,
      customer_id: body.customer_id || null,
      customer_name: body.customer_id ? customers.find((c) => c.id === body.customer_id)?.name : undefined,
      user_id: user.id,
      username: user.username,
      subtotal,
      tax_amount: tax,
      grand_total: grandTotal,
      created_at: new Date().toISOString(),
      items,
    };
    sales.unshift(sale);
    regenerateMockAlerts();
    return HttpResponse.json(sale, { status: 201 });
  }),

  http.get(`${base}/dashboard/stats`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const today = new Date().toISOString().slice(0, 10);
    const todaySales = sales
      .filter((s) => s.created_at.slice(0, 10) === today)
      .reduce((sum, s) => sum + s.grand_total, 0);
    const activeMeds = medicines.filter((m) => m.status === 'active');
    return HttpResponse.json({
      totalMedicines: activeMeds.length,
      lowStockMedicines: activeMeds.filter((m) => m.current_stock > 0 && m.current_stock <= m.reorder_level).length,
      outOfStockMedicines: activeMeds.filter((m) => m.current_stock === 0).length,
      todaySales,
      totalCustomers: customers.length,
    });
  }),

  http.get(`${base}/dashboard/recent-transactions`, async ({ request }) => {
    await delay(250);
    if (!checkAuth(request)) return unauthorized();
    const sorted = [...sales].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return HttpResponse.json(sorted.slice(0, 10));
  }),

  http.get(`${base}/inventory-alerts`, async ({ request }) => {
    await delay(250);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 10);
    const alertType = url.searchParams.get('alertType');
    let items = inventoryAlerts.filter((a) => !a.is_resolved);
    if (alertType) items = items.filter((a) => a.alert_type === alertType);
    return HttpResponse.json(paginate(items, page, limit));
  }),

  http.put(`${base}/inventory-alerts/:id/resolve`, async ({ request, params }) => {
    await delay(200);
    if (!checkAuth(request)) return unauthorized();
    const alert = inventoryAlerts.find((a) => a.id === Number(params.id));
    if (!alert) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    alert.is_resolved = 1;
    return HttpResponse.json(alert);
  }),

  http.get(`${base}/reports/sales`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const period = url.searchParams.get('period') || 'daily';
    const now = new Date();
    const filtered = sales.filter((s) => {
      const d = new Date(s.created_at);
      if (period === 'daily') return d.toDateString() === now.toDateString();
      if (period === 'weekly') return now.getTime() - d.getTime() <= 7 * 86400000;
      return now.getTime() - d.getTime() <= 30 * 86400000;
    });
    const summary = {
      transaction_count: filtered.length,
      subtotal: filtered.reduce((s, t) => s + t.subtotal, 0),
      tax_amount: filtered.reduce((s, t) => s + t.tax_amount, 0),
      grand_total: filtered.reduce((s, t) => s + t.grand_total, 0),
    };
    return HttpResponse.json({ period, summary, transactions: filtered });
  }),

  http.get(`${base}/reports/inventory`, async ({ request }) => {
    await delay(300);
    if (!checkAuth(request)) return unauthorized();
    const url = new URL(request.url);
    const type = url.searchParams.get('type') || 'current';
    const today = new Date().toISOString().slice(0, 10);
    let items = medicines.filter((m) => m.status === 'active');
    if (type === 'low') items = items.filter((m) => m.current_stock > 0 && m.current_stock <= m.reorder_level);
    if (type === 'expired') items = items.filter((m) => m.expiry_date < today);
    return HttpResponse.json({ type, items, count: items.length });
  }),

  http.get(`${base}/settings/alerts`, async ({ request }) => {
    await delay(200);
    if (!checkAuth(request)) return unauthorized();
    return HttpResponse.json(alertSettings);
  }),
];
