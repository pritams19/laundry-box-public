export type AppRole = 'admin' | 'staff';
export type OrderStatus = 'received' | 'processing' | 'ready' | 'delivered' | 'cancelled';
export type PaymentStatus = 'paid' | 'unpaid';
export type PaymentMode = 'cash' | 'upi' | 'card' | 'other';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  address: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pricing {
  id: string;
  item_id: string;
  service_id: string;
  price: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  item?: Item;
  service?: Service;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_mode: PaymentMode | null;
  total_amount: number;
  notes: string | null;
  created_by: string;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  item_id: string;
  service_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
  item?: Item;
  service?: Service;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  table_name: string;
  record_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
  profile?: Profile;
}
