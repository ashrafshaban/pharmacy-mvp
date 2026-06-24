import { getDb } from '../../database/connection';

export interface Customer {
  id: number;
  name: string;
  mobile: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export function getAll(params: {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}) {
  const db = getDb();
  let query = 'SELECT * FROM customers WHERE 1=1';
  const queryParams: (string | number)[] = [];

  if (params.search) {
    query += ' AND (name LIKE ? OR mobile LIKE ? OR email LIKE ?)';
    const term = `%${params.search}%`;
    queryParams.push(term, term, term);
  }

  const allowedSort = ['name', 'mobile', 'created_at', 'id'];
  const sortBy = allowedSort.includes(params.sortBy || '') ? params.sortBy : 'name';
  const sortOrder = params.sortOrder === 'desc' ? 'DESC' : 'ASC';
  query += ` ORDER BY ${sortBy} ${sortOrder}`;

  const all = db.prepare(query).all(...queryParams) as Customer[];
  const total = all.length;
  const start = (params.page - 1) * params.limit;
  const data = all.slice(start, start + params.limit);

  return {
    data,
    total,
    page: params.page,
    limit: params.limit,
    totalPages: Math.ceil(total / params.limit) || 1,
  };
}

export function getById(id: number): Customer | null {
  const db = getDb();
  return (db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as Customer) || null;
}

export function create(data: {
  name: string;
  mobile?: string | null;
  email?: string | null;
  address?: string | null;
}): Customer {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO customers (name, mobile, email, address) VALUES (?, ?, ?, ?)')
    .run(data.name, data.mobile || null, data.email || null, data.address || null);
  return getById(result.lastInsertRowid as number)!;
}

export function update(
  id: number,
  data: Partial<{ name: string; mobile: string | null; email: string | null; address: string | null }>
): Customer | null {
  const existing = getById(id);
  if (!existing) return null;

  const db = getDb();
  db.prepare(
    "UPDATE customers SET name = ?, mobile = ?, email = ?, address = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(
    data.name ?? existing.name,
    data.mobile !== undefined ? data.mobile : existing.mobile,
    data.email !== undefined ? data.email : existing.email,
    data.address !== undefined ? data.address : existing.address,
    id
  );

  return getById(id);
}

export function remove(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM customers WHERE id = ?').run(id);
  return result.changes > 0;
}

export function count(): number {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };
  return row.count;
}
