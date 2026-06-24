import { getDb } from '../../database/connection';
import { config } from '../../config';

export interface InventoryAlert {
  id: number;
  medicine_id: number;
  medicine_name?: string;
  sku?: string;
  alert_type: string;
  message: string;
  severity: string;
  is_resolved: number;
  created_at: string;
}

function getNearExpiryDays(): number {
  const db = getDb();
  const row = db.prepare("SELECT value FROM settings WHERE key = 'near_expiry_days'").get() as
    | { value: string }
    | undefined;
  return row ? parseInt(row.value, 10) : config.nearExpiryDays;
}

export function regenerateAlertsForMedicine(medicineId: number): void {
  const db = getDb();
  const medicine = db
    .prepare('SELECT * FROM medicines WHERE id = ?')
    .get(medicineId) as {
    id: number;
    name: string;
    current_stock: number;
    reorder_level: number;
    expiry_date: string;
  } | undefined;

  if (!medicine) return;

  db.prepare('DELETE FROM inventory_alerts WHERE medicine_id = ? AND is_resolved = 0').run(medicineId);

  const today = new Date().toISOString().slice(0, 10);
  const nearExpiryDate = new Date();
  nearExpiryDate.setDate(nearExpiryDate.getDate() + getNearExpiryDays());
  const nearExpiry = nearExpiryDate.toISOString().slice(0, 10);

  const insert = db.prepare(
    `INSERT INTO inventory_alerts (medicine_id, alert_type, message, severity)
     VALUES (?, ?, ?, ?)`
  );

  if (medicine.current_stock === 0) {
    insert.run(medicineId, 'out_of_stock', `${medicine.name} is out of stock`, 'critical');
  } else if (medicine.current_stock <= medicine.reorder_level) {
    insert.run(
      medicineId,
      'low_stock',
      `${medicine.name} is low on stock (${medicine.current_stock} remaining)`,
      'warning'
    );
  }

  if (medicine.expiry_date < today) {
    insert.run(medicineId, 'expired', `${medicine.name} has expired`, 'critical');
  } else if (medicine.expiry_date <= nearExpiry) {
    insert.run(
      medicineId,
      'near_expiry',
      `${medicine.name} expires on ${medicine.expiry_date}`,
      'warning'
    );
  }
}

export function regenerateAllAlerts(): void {
  const db = getDb();
  const medicines = db.prepare('SELECT id FROM medicines').all() as { id: number }[];
  for (const m of medicines) {
    regenerateAlertsForMedicine(m.id);
  }
}

export function getAll(params: {
  page: number;
  limit: number;
  alertType?: string;
  resolved?: boolean;
}) {
  const db = getDb();
  let query = `
    SELECT a.*, m.name as medicine_name, m.sku
    FROM inventory_alerts a
    JOIN medicines m ON a.medicine_id = m.id
    WHERE 1=1
  `;
  const queryParams: (string | number)[] = [];

  if (params.alertType) {
    query += ' AND a.alert_type = ?';
    queryParams.push(params.alertType);
  }
  if (params.resolved !== undefined) {
    query += ' AND a.is_resolved = ?';
    queryParams.push(params.resolved ? 1 : 0);
  }

  query += ' ORDER BY a.created_at DESC';

  const all = db.prepare(query).all(...queryParams) as InventoryAlert[];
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

export function resolve(id: number): InventoryAlert | null {
  const db = getDb();
  const result = db
    .prepare('UPDATE inventory_alerts SET is_resolved = 1 WHERE id = ?')
    .run(id);
  if (result.changes === 0) return null;

  return db
    .prepare(
      `SELECT a.*, m.name as medicine_name, m.sku
       FROM inventory_alerts a JOIN medicines m ON a.medicine_id = m.id
       WHERE a.id = ?`
    )
    .get(id) as InventoryAlert;
}

export function getAlertCounts() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT alert_type, COUNT(*) as count FROM inventory_alerts
       WHERE is_resolved = 0 GROUP BY alert_type`
    )
    .all() as { alert_type: string; count: number }[];

  const counts: Record<string, number> = {
    low_stock: 0,
    out_of_stock: 0,
    expired: 0,
    near_expiry: 0,
  };
  for (const row of rows) {
    counts[row.alert_type] = row.count;
  }
  return counts;
}
