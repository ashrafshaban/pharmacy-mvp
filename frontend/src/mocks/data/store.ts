import type {
  Category,
  Medicine,
  Customer,
  Sale,
  SaleItem,
  InventoryAlert,
  User,
} from '@/shared/types';

export const mockUsers: Array<User & { password: string }> = [
  { id: 1, username: 'admin', role: 'Admin', password: 'admin123' },
  { id: 2, username: 'pharmacist', role: 'Pharmacist', password: 'pharma123' },
];

export let categories: Category[] = [
  { id: 1, name: 'Analgesics', description: 'Pain relief medications', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 2, name: 'Antibiotics', description: 'Anti-bacterial medications', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 3, name: 'Antihistamines', description: 'Allergy relief', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 4, name: 'Vitamins', description: 'Vitamin supplements', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 5, name: 'Cardiovascular', description: 'Heart and blood pressure', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 6, name: 'Diabetes', description: 'Blood sugar management', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 7, name: 'Respiratory', description: 'Asthma and cough relief', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 8, name: 'Gastrointestinal', description: 'Digestive health', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 9, name: 'Dermatology', description: 'Skin care products', created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 10, name: 'First Aid', description: 'Bandages and antiseptics', created_at: '2024-01-01', updated_at: '2024-01-01' },
];

const templates = [
  { name: 'Paracetamol 500mg', generic: 'Acetaminophen', cat: 1, mfr: 'GSK', rx: 0, price: [2, 5] },
  { name: 'Ibuprofen 400mg', generic: 'Ibuprofen', cat: 1, mfr: 'Pfizer', rx: 0, price: [3, 7] },
  { name: 'Amoxicillin 250mg', generic: 'Amoxicillin', cat: 2, mfr: 'Sandoz', rx: 1, price: [8, 15] },
  { name: 'Cetirizine 10mg', generic: 'Cetirizine', cat: 3, mfr: 'UCB', rx: 0, price: [4, 8] },
  { name: 'Vitamin C 1000mg', generic: 'Ascorbic Acid', cat: 4, mfr: 'Nature Made', rx: 0, price: [6, 12] },
  { name: 'Amlodipine 5mg', generic: 'Amlodipine', cat: 5, mfr: 'Pfizer', rx: 1, price: [5, 10] },
  { name: 'Metformin 500mg', generic: 'Metformin', cat: 6, mfr: 'Merck', rx: 1, price: [3, 6] },
  { name: 'Salbutamol Inhaler', generic: 'Albuterol', cat: 7, mfr: 'GSK', rx: 1, price: [8, 15] },
  { name: 'Omeprazole 20mg', generic: 'Omeprazole', cat: 8, mfr: 'AstraZeneca', rx: 0, price: [5, 10] },
  { name: 'Hydrocortisone Cream 1%', generic: 'Hydrocortisone', cat: 9, mfr: 'Johnson', rx: 0, price: [5, 9] },
];

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildMedicines(): Medicine[] {
  const meds: Medicine[] = [];
  const stockVariants = [0, 3, 8, 15, 25, 50, 100];
  const expiryVariants = [-30, -5, 30, 60, 120, 365, 730];

  for (let i = 0; i < 50; i++) {
    const tmpl = templates[i % templates.length];
    const cat = categories.find((c) => c.id === tmpl.cat)!;
    meds.push({
      id: i + 1,
      sku: `MED-${String(i + 1).padStart(4, '0')}`,
      name: i < templates.length ? tmpl.name : `${tmpl.name} #${Math.floor(i / templates.length) + 1}`,
      generic_name: tmpl.generic,
      category_id: tmpl.cat,
      category_name: cat.name,
      manufacturer: tmpl.mfr,
      batch_number: `BATCH-2024-${String(i + 1).padStart(3, '0')}`,
      expiry_date: addDays(expiryVariants[i % expiryVariants.length]),
      purchase_price: tmpl.price[0] + (i % 3),
      selling_price: tmpl.price[1] + (i % 5),
      current_stock: stockVariants[i % stockVariants.length],
      reorder_level: 10,
      prescription_required: tmpl.rx,
      status: 'active',
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    });
  }
  return meds;
}

export let medicines: Medicine[] = buildMedicines();

const customerNames = [
  'Ahmed Hassan', 'Fatima Ali', 'Mohammed Omar', 'Sara Ibrahim', 'Omar Khalil',
  'Layla Mahmoud', 'Youssef Nasser', 'Nour Saleh', 'Khaled Farid', 'Mariam Zaki',
  'Hassan Rashid', 'Amina Fawzi', 'Tariq Hamza', 'Dina Karim', 'Samir Adel',
  'Rania Mostafa', 'Walid Samir', 'Hana Tarek', 'Bassam Fouad', 'Lina Wael',
];

export let customers: Customer[] = customerNames.map((name, i) => ({
  id: i + 1,
  name,
  mobile: `+2010${String(10000000 + i).slice(0, 8)}`,
  email: `customer${i + 1}@email.com`,
  address: `${100 + i} Main Street, Cairo`,
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
}));

function buildSales(): Sale[] {
  const salesList: Sale[] = [];
  for (let i = 0; i < 100; i++) {
    const med = medicines[i % medicines.length];
    const qty = (i % 3) + 1;
    const lineTotal = med.selling_price * qty;
    const tax = Math.round(lineTotal * 0.1 * 100) / 100;
    const daysAgo = i % 90;
    const saleDate = new Date();
    saleDate.setDate(saleDate.getDate() - daysAgo);

    const items: SaleItem[] = [{
      id: i * 2 + 1,
      sale_id: i + 1,
      medicine_id: med.id,
      medicine_name: med.name,
      quantity: qty,
      unit_price: med.selling_price,
      line_total: lineTotal,
    }];

    salesList.push({
      id: i + 1,
      transaction_number: `TXN-SEED-${String(i + 1).padStart(4, '0')}`,
      customer_id: (i % 20) + 1,
      customer_name: customers[i % 20].name,
      user_id: i % 2 === 0 ? 1 : 2,
      username: i % 2 === 0 ? 'admin' : 'pharmacist',
      subtotal: lineTotal,
      tax_amount: tax,
      grand_total: Math.round((lineTotal + tax) * 100) / 100,
      created_at: saleDate.toISOString(),
      items,
    });
  }
  return salesList;
}

export let sales: Sale[] = buildSales();
export let inventoryAlerts: InventoryAlert[] = [];
export let alertSettings = { near_expiry_days: 90, tax_rate: 0.1 };

let nextCategoryId = 11;
let nextMedicineId = 51;
let nextCustomerId = 21;
let nextSaleId = 101;
let nextAlertId = 1;

export function getNextCategoryId() { return nextCategoryId++; }
export function getNextMedicineId() { return nextMedicineId++; }
export function getNextCustomerId() { return nextCustomerId++; }
export function getNextSaleId() { return nextSaleId++; }
export function getNextAlertId() { return nextAlertId++; }

export function regenerateMockAlerts(): void {
  const today = new Date().toISOString().slice(0, 10);
  const nearDate = new Date();
  nearDate.setDate(nearDate.getDate() + alertSettings.near_expiry_days);
  const nearExpiry = nearDate.toISOString().slice(0, 10);

  inventoryAlerts = [];
  for (const med of medicines) {
    if (med.status !== 'active') continue;
    if (med.current_stock === 0) {
      inventoryAlerts.push({
        id: getNextAlertId(),
        medicine_id: med.id,
        medicine_name: med.name,
        sku: med.sku,
        alert_type: 'out_of_stock',
        message: `${med.name} is out of stock`,
        severity: 'critical',
        is_resolved: 0,
        created_at: new Date().toISOString(),
      });
    } else if (med.current_stock <= med.reorder_level) {
      inventoryAlerts.push({
        id: getNextAlertId(),
        medicine_id: med.id,
        medicine_name: med.name,
        sku: med.sku,
        alert_type: 'low_stock',
        message: `${med.name} is low on stock (${med.current_stock} remaining)`,
        severity: 'warning',
        is_resolved: 0,
        created_at: new Date().toISOString(),
      });
    }
    if (med.expiry_date < today) {
      inventoryAlerts.push({
        id: getNextAlertId(),
        medicine_id: med.id,
        medicine_name: med.name,
        sku: med.sku,
        alert_type: 'expired',
        message: `${med.name} has expired`,
        severity: 'critical',
        is_resolved: 0,
        created_at: new Date().toISOString(),
      });
    } else if (med.expiry_date <= nearExpiry) {
      inventoryAlerts.push({
        id: getNextAlertId(),
        medicine_id: med.id,
        medicine_name: med.name,
        sku: med.sku,
        alert_type: 'near_expiry',
        message: `${med.name} expires on ${med.expiry_date}`,
        severity: 'warning',
        is_resolved: 0,
        created_at: new Date().toISOString(),
      });
    }
  }
}

regenerateMockAlerts();

export function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length;
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}
