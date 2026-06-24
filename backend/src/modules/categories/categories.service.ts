import { getDb } from '../../database/connection';

export interface Category {
  id: number;
  name: string;
  description: string | null;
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
  let query = 'SELECT * FROM categories WHERE 1=1';
  const queryParams: (string | number)[] = [];

  if (params.search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    const term = `%${params.search}%`;
    queryParams.push(term, term);
  }

  const allowedSort = ['name', 'created_at', 'id'];
  const sortBy = allowedSort.includes(params.sortBy || '') ? params.sortBy : 'name';
  const sortOrder = params.sortOrder === 'desc' ? 'DESC' : 'ASC';
  query += ` ORDER BY ${sortBy} ${sortOrder}`;

  const all = db.prepare(query).all(...queryParams) as Category[];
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

export function getById(id: number): Category | null {
  const db = getDb();
  return (db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Category) || null;
}

export function create(data: { name: string; description?: string | null }): Category {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO categories (name, description) VALUES (?, ?)')
    .run(data.name, data.description || null);
  return getById(result.lastInsertRowid as number)!;
}

export function update(
  id: number,
  data: { name?: string; description?: string | null }
): Category | null {
  const existing = getById(id);
  if (!existing) return null;

  const db = getDb();
  db.prepare(
    "UPDATE categories SET name = ?, description = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(data.name ?? existing.name, data.description ?? existing.description, id);

  return getById(id);
}

export function remove(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getAllSimple(): Category[] {
  const db = getDb();
  return db.prepare('SELECT * FROM categories ORDER BY name').all() as Category[];
}
