
export interface Product {
  id: string;
  description: string;
  category: string;
  buyPrice: number;
  margin: number;
  sellPrice: number;
  quantity: number;
  minStock: number;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface Sale {
  id: string;
  productId: string;
  productDescription: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  paymentMethod: 'Dinheiro' | 'Cartão de Crédito' | 'Cartão de Débito' | 'PIX';
  createdAt: string;
}

export interface DashboardStats {
  totalItems: number;
  totalStockValue: number;
  lowStockItems: number;
  averageMargin: number;
  totalRevenue: number;
}
