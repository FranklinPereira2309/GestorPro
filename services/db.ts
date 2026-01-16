
import { Product, User, Sale } from '../types';

const DB_KEY = 'gestorpro_inventory_db';
const USERS_KEY = 'gestorpro_users_db';
const SALES_KEY = 'gestorpro_sales_db';

interface UserWithPass extends User {
  password: string;
}

export const db = {
  // Produtos
  getProducts: (): Product[] => {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveProducts: (products: Product[]) => {
    localStorage.setItem(DB_KEY, JSON.stringify(products));
  },

  addProduct: (product: Omit<Product, 'id' | 'updatedAt'>): Product => {
    const products = db.getProducts();
    const newProduct: Product = {
      ...product,
      id: crypto.randomUUID(),
      updatedAt: new Date().toISOString()
    };
    db.saveProducts([...products, newProduct]);
    return newProduct;
  },

  updateProduct: (id: string, updates: Partial<Product>): Product => {
    const products = db.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Produto não encontrado');
    
    const updatedProduct = { 
      ...products[index], 
      ...updates, 
      updatedAt: new Date().toISOString() 
    };
    products[index] = updatedProduct;
    db.saveProducts(products);
    return updatedProduct;
  },

  deleteProduct: (id: string) => {
    const products = db.getProducts();
    db.saveProducts(products.filter(p => p.id !== id));
  },

  // Vendas
  getSales: (): Sale[] => {
    const data = localStorage.getItem(SALES_KEY);
    return data ? JSON.parse(data) : [];
  },

  addSale: (saleData: Omit<Sale, 'id' | 'createdAt' | 'totalPrice'>): Sale => {
    const products = db.getProducts();
    const productIndex = products.findIndex(p => p.id === saleData.productId);
    
    if (productIndex === -1) throw new Error('Produto não encontrado');
    if (products[productIndex].quantity < saleData.quantity) {
      throw new Error(`Estoque insuficiente. Disponível: ${products[productIndex].quantity}`);
    }

    // Registrar Venda
    const sales = db.getSales();
    const newSale: Sale = {
      ...saleData,
      id: crypto.randomUUID(),
      totalPrice: saleData.quantity * saleData.unitPrice,
      createdAt: new Date().toISOString()
    };
    
    localStorage.setItem(SALES_KEY, JSON.stringify([...sales, newSale]));

    // Atualizar Estoque
    products[productIndex].quantity -= saleData.quantity;
    products[productIndex].updatedAt = new Date().toISOString();
    db.saveProducts(products);

    return newSale;
  },

  // Usuários
  getUsers: (): UserWithPass[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  registerUser: (name: string, email: string, pass: string): User => {
    const users = db.getUsers();
    if (users.find(u => u.email === email)) {
      throw new Error('Este e-mail já está cadastrado.');
    }
    const newUser: UserWithPass = {
      id: crypto.randomUUID(),
      name,
      email,
      password: pass,
      role: 'admin'
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    const { password, ...userWithoutPass } = newUser;
    return userWithoutPass;
  },

  authenticate: (email: string, pass: string): User | null => {
    const users = db.getUsers();
    const found = users.find(u => u.email === email && u.password === pass);
    if (found) {
      const { password, ...userWithoutPass } = found;
      return userWithoutPass;
    }
    return null;
  }
};
