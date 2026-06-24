import { getDb } from '../../database/connection';
import { regenerateAlertsForMedicine } from '../inventory-alerts/inventory-alerts.service';

export interface Medicine {
  id: number;
  sku: string;
  name: string;
  generic_name: string | null;
  category_id: number;
  category_name?: string;
  manufacturer: string | null;
  batch_number: string | null;
  expiry_date: string;
  purchase_price: number;
  selling_price: number;
  current_stock: number;
  reorder_level: number;
  prescription_required: number;
  status: string;
  created_at: string;
  updated_at: string;
}

function mapRow(row: Medicine & { category_name?: string }): Medicine {
  return {
    ...row,
    prescription_required: row.prescription_required,
  };
}

export function getAll(params: {
  page: number;
  limit: number;
  search?: string;
  categoryId?: number;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
}) {
  const db = getDb();
  let query = `
    SELECT m.*, c.name as category_name
    FROM medicines m
    LEFT JOIN categories c ON m.category_id = c.id
    WHERE 1=1
  `;
  const queryParams: (string | number)[] = [];

  if (params.search) {
    query += ' AND (m.name LIKE ? OR m.sku LIKE ? OR m.generic_name LIKE ?)';
    const term = `%${params.search}%`;
    queryParams.push(term, term, term);
  }
  if (params.categoryId) {
    query += ' AND m.category_id = ?';
    queryParams.push(params.categoryId);
  }
  if (params.status) {
    query += ' AND m.status = ?';
    queryParams.push(params.status);
  }

  const allowedSort = ['name', 'sku', 'current_stock', 'expiry_date', 'selling_price', 'created_at'];
  const sortBy = allowedSort.includes(params.sortBy || '') ? `m.${params.sortBy}` : 'm.name';
  const sortOrder = params.sortOrder === 'desc' ? 'DESC' : 'ASC';
  query += ` ORDER BY ${sortBy} ${sortOrder}`;

  const all = db.prepare(query).all(...queryParams) as Medicine[];
  const total = all.length;
  const start = (params.page - 1) * params.limit;
  const data = all.slice(start, start + params.limit).map(mapRow);

  return {
    data,
    total,
    page: params.page,
    limit: params.limit,
    totalPages: Math.ceil(total / params.limit) || 1,
  };
}

export function getById(id: number): Medicine | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT m.*, c.name as category_name FROM medicines m
       LEFT JOIN categories c ON m.category_id = c.id WHERE m.id = ?`
    )
    .get(id) as Medicine | undefined;
  return row ? mapRow(row) : null;
}

export function create(data: {
  sku: string;
  name: string;
  generic_name?: string | null;
  category_id: number;
  manufacturer?: string | null;
  batch_number?: string | null;
  expiry_date: string;
  purchase_price: number;
  selling_price: number;
  current_stock?: number;
  reorder_level?: number;
  prescription_required?: boolean;
  status?: string;
}): Medicine {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO medicines (sku, name, generic_name, category_id, manufacturer, batch_number,
        expiry_date, purchase_price, selling_price, current_stock, reorder_level,
        prescription_required, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.sku,
      data.name,
      data.generic_name || null,
      data.category_id,
      data.manufacturer || null,
      data.batch_number || null,
      data.expiry_date,
      data.purchase_price,
      data.selling_price,
      data.current_stock ?? 0,
      data.reorder_level ?? 10,
      data.prescription_required ? 1 : 0,
      data.status || 'active'
    );

  const id = result.lastInsertRowid as number;
  regenerateAlertsForMedicine(id);
  return getById(id)!;
}

export function update(
  id: number,
  data: Partial<{
    sku: string;
    name: string;
    generic_name: string | null;
    category_id: number;
    manufacturer: string | null;
    batch_number: string | null;
    expiry_date: string;
    purchase_price: number;
    selling_price: number;
    current_stock: number;
    reorder_level: number;
    prescription_required: boolean;
    status: string;
  }>
): Medicine | null {
  const existing = getById(id);
  if (!existing) return null;

  const db = getDb();
  db.prepare(
    `UPDATE medicines SET
      sku = ?, name = ?, generic_name = ?, category_id = ?, manufacturer = ?,
      batch_number = ?, expiry_date = ?, purchase_price = ?, selling_price = ?,
      current_stock = ?, reorder_level = ?, prescription_required = ?, status = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    data.sku ?? existing.sku,
    data.name ?? existing.name,
    data.generic_name !== undefined ? data.generic_name : existing.generic_name,
    data.category_id ?? existing.category_id,
    data.manufacturer !== undefined ? data.manufacturer : existing.manufacturer,
    data.batch_number !== undefined ? data.batch_number : existing.batch_number,
    data.expiry_date ?? existing.expiry_date,
    data.purchase_price ?? existing.purchase_price,
    data.selling_price ?? existing.selling_price,
    data.current_stock ?? existing.current_stock,
    data.reorder_level ?? existing.reorder_level,
    data.prescription_required !== undefined
      ? data.prescription_required
        ? 1
        : 0
      : existing.prescription_required,
    data.status ?? existing.status,
    id
  );

  regenerateAlertsForMedicine(id);
  return getById(id);
}

export function remove(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM medicines WHERE id = ?').run(id);
  return result.changes > 0;
}

export function decrementStock(medicineId: number, quantity: number): void {
  const db = getDb();
  db.prepare(
    "UPDATE medicines SET current_stock = current_stock - ?, updated_at = datetime('now') WHERE id = ?"
  ).run(quantity, medicineId);
  regenerateAlertsForMedicine(medicineId);
}
