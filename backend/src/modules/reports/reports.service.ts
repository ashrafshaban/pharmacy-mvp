import { getDb } from '../../database/connection';
import { toCsv } from '../../utils/pagination';

function getDateFilter(period: string): string {
  switch (period) {
    case 'weekly':
      return "date(created_at) >= date('now', '-7 days')";
    case 'monthly':
      return "date(created_at) >= date('now', '-30 days')";
    case 'daily':
    default:
      return "date(created_at) = date('now')";
  }
}

export function getSalesReport(period: string) {
  const db = getDb();
  const filter = getDateFilter(period);

  const summary = db
    .prepare(
      `SELECT COUNT(*) as transaction_count, COALESCE(SUM(subtotal), 0) as subtotal,
              COALESCE(SUM(tax_amount), 0) as tax_amount, COALESCE(SUM(grand_total), 0) as grand_total
       FROM sales WHERE ${filter}`
    )
    .get() as {
    transaction_count: number;
    subtotal: number;
    tax_amount: number;
    grand_total: number;
  };

  const transactions = db
    .prepare(
      `SELECT s.*, c.name as customer_name
       FROM sales s LEFT JOIN customers c ON s.customer_id = c.id
       WHERE ${filter.replace(/created_at/g, 's.created_at')}
       ORDER BY s.created_at DESC`
    )
    .all();

  return { period, summary, transactions };
}

export function exportSalesReportCsv(period: string): string {
  const report = getSalesReport(period);
  const headers = ['Transaction #', 'Customer', 'Subtotal', 'Tax', 'Grand Total', 'Date'];
  const rows = (report.transactions as Array<{
    transaction_number: string;
    customer_name: string | null;
    subtotal: number;
    tax_amount: number;
    grand_total: number;
    created_at: string;
  }>).map((t) => [
    t.transaction_number,
    t.customer_name || 'Walk-in',
    t.subtotal,
    t.tax_amount,
    t.grand_total,
    t.created_at,
  ]);
  return toCsv(headers, rows);
}

export function getInventoryReport(type: string) {
  const db = getDb();
  let query = `
    SELECT m.*, c.name as category_name
    FROM medicines m
    LEFT JOIN categories c ON m.category_id = c.id
  `;

  switch (type) {
    case 'low':
      query += " WHERE m.current_stock > 0 AND m.current_stock <= m.reorder_level AND m.status = 'active'";
      break;
    case 'expired':
      query += " WHERE m.expiry_date < date('now') AND m.status = 'active'";
      break;
    case 'current':
    default:
      query += " WHERE m.status = 'active'";
      break;
  }

  query += ' ORDER BY m.name';
  const items = db.prepare(query).all();
  return { type, items, count: (items as unknown[]).length };
}

export function exportInventoryReportCsv(type: string): string {
  const report = getInventoryReport(type);
  const headers = ['SKU', 'Name', 'Category', 'Stock', 'Reorder Level', 'Expiry', 'Selling Price'];
  const rows = (report.items as Array<{
    sku: string;
    name: string;
    category_name: string | null;
    current_stock: number;
    reorder_level: number;
    expiry_date: string;
    selling_price: number;
  }>).map((m) => [
    m.sku,
    m.name,
    m.category_name || '',
    m.current_stock,
    m.reorder_level,
    m.expiry_date,
    m.selling_price,
  ]);
  return toCsv(headers, rows);
}
