export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  includes: string;
  minOrder: number;
  image?: string;
  active?: boolean;
  isCustomBuilder?: boolean; // New flag for "Arma tu bowl"
}

export interface RawMaterial {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shippingName: string;
  shippingCost: number;
  total: number;
  status: 'Pendiente' | 'Completado' | 'Cancelado';
  notes?: string;
}

export interface Client {
  name: string;
  email: string;
  phone: string;
  lastOrderDate: string;
  totalOrders: number;
  totalSpent: number;
}

export interface AdminConfig {
  ownerEmail: string;
  ownerWhatsapp: string;
  companyName: string;
  logoUrl: string;
  passwordHash: string; 
}

export interface BudgetResult {
  affordable: Product[];
  suggestions: Product[];
  remaining: number;
  status: 'ok' | 'tight' | 'impossible';
}