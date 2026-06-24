export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface User {
  id: number;
  username: string;
  role: 'Admin' | 'Pharmacist';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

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
  prescription_required: number | boolean;
  status: 'active' | 'inactive' | 'discontinued';
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  name: string;
  mobile: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaleItem {
  id?: number;
  sale_id?: number;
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

export interface InventoryAlert {
  id: number;
  medicine_id: number;
  medicine_name?: string;
  sku?: string;
  alert_type: 'low_stock' | 'out_of_stock' | 'expired' | 'near_expiry';
  message: string;
  severity: 'info' | 'warning' | 'critical';
  is_resolved: number | boolean;
  created_at: string;
}

export interface DashboardStats {
  totalMedicines: number;
  lowStockMedicines: number;
  outOfStockMedicines: number;
  todaySales: number;
  totalCustomers: number;
}

export interface SalesReport {
  period: string;
  summary: {
    transaction_count: number;
    subtotal: number;
    tax_amount: number;
    grand_total: number;
  };
  transactions: Sale[];
}

export interface InventoryReport {
  type: string;
  items: Medicine[];
  count: number;
}

export interface AlertSettings {
  near_expiry_days: number;
  tax_rate: number;
}

export interface CreateSalePayload {
  customer_id?: number | null;
  items: { medicine_id: number; quantity: number }[];
}
