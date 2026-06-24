import { getDb } from '../../database/connection';
import * as customerService from '../customers/customers.service';
import * as salesService from '../sales/sales.service';

export function getStats() {
  const db = getDb();

  const totalMedicines = (
    db.prepare("SELECT COUNT(*) as count FROM medicines WHERE status = 'active'").get() as {
      count: number;
    }
  ).count;

  const lowStock = (
    db.prepare(
      'SELECT COUNT(*) as count FROM medicines WHERE current_stock > 0 AND current_stock <= reorder_level AND status = ?'
    ).get('active') as { count: number }
  ).count;

  const outOfStock = (
    db.prepare("SELECT COUNT(*) as count FROM medicines WHERE current_stock = 0 AND status = 'active'").get() as {
      count: number;
    }
  ).count;

  const todaySales = salesService.getTodaySalesTotal();
  const totalCustomers = customerService.count();

  return {
    totalMedicines,
    lowStockMedicines: lowStock,
    outOfStockMedicines: outOfStock,
    todaySales,
    totalCustomers,
  };
}

export function getRecentTransactions(limit = 10) {
  return salesService.getRecentTransactions(limit);
}
