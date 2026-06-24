import bcrypt from 'bcryptjs';
import { getDb } from './connection';

const CATEGORIES = [
  ['Analgesics', 'Pain relief medications'],
  ['Antibiotics', 'Anti-bacterial medications'],
  ['Antihistamines', 'Allergy relief'],
  ['Vitamins', 'Vitamin supplements'],
  ['Cardiovascular', 'Heart and blood pressure'],
  ['Diabetes', 'Blood sugar management'],
  ['Respiratory', 'Asthma and cough relief'],
  ['Gastrointestinal', 'Digestive health'],
  ['Dermatology', 'Skin care products'],
  ['First Aid', 'Bandages and antiseptics'],
];

const MEDICINE_TEMPLATES = [
  { name: 'Paracetamol 500mg', generic: 'Acetaminophen', cat: 1, mfr: 'GSK', rx: 0, price: [2, 5] },
  { name: 'Ibuprofen 400mg', generic: 'Ibuprofen', cat: 1, mfr: 'Pfizer', rx: 0, price: [3, 7] },
  { name: 'Aspirin 100mg', generic: 'Acetylsalicylic Acid', cat: 1, mfr: 'Bayer', rx: 0, price: [2, 4] },
  { name: 'Amoxicillin 250mg', generic: 'Amoxicillin', cat: 2, mfr: 'Sandoz', rx: 1, price: [8, 15] },
  { name: 'Azithromycin 500mg', generic: 'Azithromycin', cat: 2, mfr: 'Pfizer', rx: 1, price: [12, 22] },
  { name: 'Ciprofloxacin 500mg', generic: 'Ciprofloxacin', cat: 2, mfr: 'Bayer', rx: 1, price: [10, 18] },
  { name: 'Cetirizine 10mg', generic: 'Cetirizine', cat: 3, mfr: 'UCB', rx: 0, price: [4, 8] },
  { name: 'Loratadine 10mg', generic: 'Loratadine', cat: 3, mfr: 'Schering', rx: 0, price: [5, 9] },
  { name: 'Vitamin C 1000mg', generic: 'Ascorbic Acid', cat: 4, mfr: 'Nature Made', rx: 0, price: [6, 12] },
  { name: 'Vitamin D3 1000IU', generic: 'Cholecalciferol', cat: 4, mfr: 'Nature Made', rx: 0, price: [8, 14] },
  { name: 'Multivitamin Daily', generic: 'Multivitamin', cat: 4, mfr: 'Centrum', rx: 0, price: [15, 25] },
  { name: 'Amlodipine 5mg', generic: 'Amlodipine', cat: 5, mfr: 'Pfizer', rx: 1, price: [5, 10] },
  { name: 'Metoprolol 50mg', generic: 'Metoprolol', cat: 5, mfr: 'AstraZeneca', rx: 1, price: [6, 12] },
  { name: 'Atorvastatin 20mg', generic: 'Atorvastatin', cat: 5, mfr: 'Pfizer', rx: 1, price: [10, 18] },
  { name: 'Metformin 500mg', generic: 'Metformin', cat: 6, mfr: 'Merck', rx: 1, price: [3, 6] },
  { name: 'Glimepiride 2mg', generic: 'Glimepiride', cat: 6, mfr: 'Sanofi', rx: 1, price: [5, 10] },
  { name: 'Salbutamol Inhaler', generic: 'Albuterol', cat: 7, mfr: 'GSK', rx: 1, price: [8, 15] },
  { name: 'Budesonide Inhaler', generic: 'Budesonide', cat: 7, mfr: 'AstraZeneca', rx: 1, price: [20, 35] },
  { name: 'Omeprazole 20mg', generic: 'Omeprazole', cat: 8, mfr: 'AstraZeneca', rx: 0, price: [5, 10] },
  { name: 'Ranitidine 150mg', generic: 'Ranitidine', cat: 8, mfr: 'GSK', rx: 0, price: [4, 8] },
  { name: 'Hydrocortisone Cream 1%', generic: 'Hydrocortisone', cat: 9, mfr: 'Johnson', rx: 0, price: [5, 9] },
  { name: 'Clotrimazole Cream', generic: 'Clotrimazole', cat: 9, mfr: 'Bayer', rx: 0, price: [6, 11] },
  { name: 'Bandage Roll 5cm', generic: 'Gauze Bandage', cat: 10, mfr: '3M', rx: 0, price: [2, 4] },
  { name: 'Antiseptic Solution 100ml', generic: 'Povidone Iodine', cat: 10, mfr: 'Betadine', rx: 0, price: [4, 7] },
  { name: 'Diclofenac Gel 1%', generic: 'Diclofenac', cat: 1, mfr: 'Novartis', rx: 0, price: [6, 11] },
];

const CUSTOMER_NAMES = [
  'Ahmed Hassan', 'Fatima Ali', 'Mohammed Omar', 'Sara Ibrahim', 'Omar Khalil',
  'Layla Mahmoud', 'Youssef Nasser', 'Nour Saleh', 'Khaled Farid', 'Mariam Zaki',
  'Hassan Rashid', 'Amina Fawzi', 'Tariq Hamza', 'Dina Karim', 'Samir Adel',
  'Rania Mostafa', 'Walid Samir', 'Hana Tarek', 'Bassam Fouad', 'Lina Wael',
];

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function seedDatabase(): void {
  const db = getDb();

  const adminHash = bcrypt.hashSync('admin123', 10);
  const pharmaHash = bcrypt.hashSync('pharma123', 10);

  db.prepare(
    'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?), (?, ?, ?)'
  ).run('admin', adminHash, 'Admin', 'pharmacist', pharmaHash, 'Pharmacist');

  const insertCategory = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
  for (const [name, desc] of CATEGORIES) {
    insertCategory.run(name, desc);
  }

  db.prepare("INSERT INTO settings (key, value) VALUES ('near_expiry_days', '90')").run();

  const insertMedicine = db.prepare(
    `INSERT INTO medicines (sku, name, generic_name, category_id, manufacturer, batch_number,
      expiry_date, purchase_price, selling_price, current_stock, reorder_level,
      prescription_required, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`
  );

  const medicines: { id: number; selling_price: number; stock: number }[] = [];

  for (let i = 0; i < 50; i++) {
    const tmpl = MEDICINE_TEMPLATES[i % MEDICINE_TEMPLATES.length];
    const sku = `MED-${String(i + 1).padStart(4, '0')}`;
    const stockVariants = [0, 3, 8, 15, 25, 50, 100];
    const stock = stockVariants[i % stockVariants.length];
    const expiryVariants = [-30, -5, 30, 60, 120, 365, 730];
    const expiry = addDays(expiryVariants[i % expiryVariants.length]);
    const purchasePrice = tmpl.price[0] + (i % 3);
    const sellingPrice = tmpl.price[1] + (i % 5);

    const result = insertMedicine.run(
      sku,
      `${tmpl.name}${i >= MEDICINE_TEMPLATES.length ? ` #${Math.floor(i / MEDICINE_TEMPLATES.length) + 1}` : ''}`,
      tmpl.generic,
      tmpl.cat,
      tmpl.mfr,
      `BATCH-${2024 + (i % 2)}-${String(i + 1).padStart(3, '0')}`,
      expiry,
      purchasePrice,
      sellingPrice,
      stock,
      10,
      tmpl.rx
    );
    medicines.push({ id: result.lastInsertRowid as number, selling_price: sellingPrice, stock });
  }

  const insertCustomer = db.prepare(
    'INSERT INTO customers (name, mobile, email, address) VALUES (?, ?, ?, ?)'
  );
  for (let i = 0; i < 20; i++) {
    insertCustomer.run(
      CUSTOMER_NAMES[i],
      `+2010${String(10000000 + i).slice(0, 8)}`,
      `customer${i + 1}@email.com`,
      `${100 + i} Main Street, Cairo`
    );
  }

  const insertSale = db.prepare(
    `INSERT INTO sales (transaction_number, customer_id, user_id, subtotal, tax_amount, grand_total, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertSaleItem = db.prepare(
    'INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)'
  );

  for (let i = 0; i < 100; i++) {
    const customerId = (i % 20) + 1;
    const userId = i % 2 === 0 ? 1 : 2;
    const medIndex = i % medicines.length;
    const med = medicines[medIndex];
    const qty = (i % 3) + 1;
    const lineTotal = med.selling_price * qty;
    const tax = Math.round(lineTotal * 0.1 * 100) / 100;
    const grandTotal = Math.round((lineTotal + tax) * 100) / 100;
    const daysAgo = i % 90;
    const saleDate = new Date();
    saleDate.setDate(saleDate.getDate() - daysAgo);
    const createdAt = saleDate.toISOString().replace('T', ' ').slice(0, 19);
    const txnNum = `TXN-SEED-${String(i + 1).padStart(4, '0')}`;

    const saleResult = insertSale.run(txnNum, customerId, userId, lineTotal, tax, grandTotal, createdAt);
    insertSaleItem.run(saleResult.lastInsertRowid, med.id, qty, med.selling_price, lineTotal);

    if (i % 5 === 0 && medIndex + 1 < medicines.length) {
      const med2 = medicines[medIndex + 1];
      const qty2 = 1;
      const lt2 = med2.selling_price * qty2;
      insertSaleItem.run(saleResult.lastInsertRowid, med2.id, qty2, med2.selling_price, lt2);
    }
  }

  console.log('Database seeded successfully');
}
