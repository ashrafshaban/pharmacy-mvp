import { getDb } from '../../database/connection';
import { config } from '../../config';
import { generateTransactionNumber } from '../../utils/pagination';
import * as medicineService from '../medicines/medicines.service';

export interface SaleItem {
  id: number;
  sale_id: number;
  medicine_id: number;
  medicine_name?: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Sale {
  id: number;
  transaction_number: string;
  customer_id: number | null;
  customer_name?: string;
  user_id: number;
  username?: string;
  subtotal: number;
  tax_amount: number;
  grand_total: number;
  created_at: string;
  items?: SaleItem[];
}

export function getAll(params: {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}) {
  const db = getDb();
  let query = `
    SELECT s.*, c.name as customer_name, u.username
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN users u ON s.user_id = u.id
    WHERE 1=1
  `;
  const queryParams: (string | number)[] = [];

  if (params.search) {
    query += ' AND (s.transaction_number LIKE ? OR c.name LIKE ?)';
    const term = `%${params.search}%`;
    queryParams.push(term, term);
  }

  const allowedSort = ['created_at', 'grand_total', 'transaction_number'];
  const sortBy = allowedSort.includes(params.sortBy || '') ? `s.${params.sortBy}` : 's.created_at';
  const sortOrder = params.sortOrder === 'asc' ? 'ASC' : 'DESC';
  query += ` ORDER BY ${sortBy} ${sortOrder}`;

  const all = db.prepare(query).all(...queryParams) as Sale[];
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

export function getById(id: number): Sale | null {
  const db = getDb();
  const sale = db
    .prepare(
      `SELECT s.*, c.name as customer_name, u.username
       FROM sales s
       LEFT JOIN customers c ON s.customer_id = c.id
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`
    )
    .get(id) as Sale | undefined;

  if (!sale) return null;

  const items = db
    .prepare(
      `SELECT si.*, m.name as medicine_name
       FROM sale_items si
       JOIN medicines m ON si.medicine_id = m.id
       WHERE si.sale_id = ?`
    )
    .all(id) as SaleItem[];

  return { ...sale, items };
}

export function create(
  userId: number,
  data: { customer_id?: number | null; items: { medicine_id: number; quantity: number }[] }
): Sale {
  const db = getDb();

  const createSale = db.transaction(() => {
    let subtotal = 0;
    const lineItems: { medicine_id: number; quantity: number; unit_price: number; line_total: number }[] = [];

    for (const item of data.items) {
      const medicine = medicineService.getById(item.medicine_id);
      if (!medicine) {
        throw new Error(`Medicine ${item.medicine_id} not found`);
      }
      if (medicine.current_stock < item.quantity) {
        throw new Error(`Insufficient stock for ${medicine.name}`);
      }
      const lineTotal = medicine.selling_price * item.quantity;
      subtotal += lineTotal;
      lineItems.push({
        medicine_id: item.medicine_id,
        quantity: item.quantity,
        unit_price: medicine.selling_price,
        line_total: lineTotal,
      });
    }

    const taxAmount = Math.round(subtotal * config.taxRate * 100) / 100;
    const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;
    const transactionNumber = generateTransactionNumber();

    const saleResult = db
      .prepare(
        `INSERT INTO sales (transaction_number, customer_id, user_id, subtotal, tax_amount, grand_total)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        transactionNumber,
        data.customer_id || null,
        userId,
        subtotal,
        taxAmount,
        grandTotal
      );

    const saleId = saleResult.lastInsertRowid as number;
    const insertItem = db.prepare(
      `INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?)`
    );

    for (const item of lineItems) {
      insertItem.run(saleId, item.medicine_id, item.quantity, item.unit_price, item.line_total);
      medicineService.decrementStock(item.medicine_id, item.quantity);
    }

    return saleId;
  });

  const saleId = createSale();
  return getById(saleId)!;
}

export function getTodaySalesTotal(): number {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(grand_total), 0) as total FROM sales
       WHERE date(created_at) = date('now')`
    )
    .get() as { total: number };
  return row.total;
}

export function getRecentTransactions(limit = 10): Sale[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT s.*, c.name as customer_name, u.username
       FROM sales s
       LEFT JOIN customers c ON s.customer_id = c.id
       LEFT JOIN users u ON s.user_id = u.id
       ORDER BY s.created_at DESC
       LIMIT ?`
    )
    .all(limit) as Sale[];
}
