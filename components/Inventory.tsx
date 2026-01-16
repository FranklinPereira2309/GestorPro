
import React, { useState } from 'react';
import { Product } from '../types';
import { db } from '../services/db';

interface InventoryProps {
  products: Product[];
  onRefresh: () => void;
}

const Inventory: React.FC<InventoryProps> = ({ products, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    description: '',
    category: '',
    buyPrice: 0,
    margin: 30,
    quantity: 0,
    minStock: 5
  });

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        description: product.description,
        category: product.category,
        buyPrice: product.buyPrice,
        margin: product.margin,
        quantity: product.quantity,
        minStock: product.minStock
      });
    } else {
      setEditingProduct(null);
      setFormData({ description: '', category: '', buyPrice: 0, margin: 30, quantity: 0, minStock: 5 });
    }
    setIsModalOpen(true);
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value === '0') {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sellPrice = formData.buyPrice * (1 + formData.margin / 100);
    
    if (editingProduct) {
      db.updateProduct(editingProduct.id, { ...formData, sellPrice });
    } else {
      db.addProduct({ ...formData, sellPrice });
    }
    
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      db.deleteProduct(id);
      onRefresh();
    }
  };

  const filteredProducts = products.filter(p => 
    p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Catálogo de Produtos</h2>
          <p className="text-gray-500">Administre as informações básicas e estoque dos seus produtos.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Cadastrar Produto
        </button>
      </div>

      <div className="glass win-shadow rounded-2xl border border-white overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-white/50">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Pesquisar por descrição ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Descrição</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4 text-center">Estoque</th>
                <th className="px-6 py-4">Custo</th>
                <th className="px-6 py-4">Margem</th>
                <th className="px-6 py-4">Venda</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white/30 text-sm">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-800">{p.description}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-lg uppercase">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`font-mono font-bold px-2 py-1 rounded-md ${p.quantity <= p.minStock ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
                      {p.quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">R$ {p.buyPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 text-gray-600">{p.margin}%</td>
                  <td className="px-6 py-4 font-bold text-blue-700">R$ {p.sellPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button 
                      onClick={() => handleOpenModal(p)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDelete(p.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    Nenhum produto em estoque.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Produto */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass win-shadow w-full max-w-xl rounded-3xl border border-white p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
               <span className="p-2 bg-blue-100 text-blue-600 rounded-lg">📋</span>
               {editingProduct ? 'Atualizar Produto' : 'Novo Produto'}
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Descrição do Item</label>
                <input
                  required
                  type="text"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Categoria</label>
                <input
                  required
                  type="text"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Estoque Atual</label>
                <input
                  required
                  type="number"
                  onFocus={handleInputFocus}
                  value={formData.quantity}
                  onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Custo Unitário (R$)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  onFocus={handleInputFocus}
                  value={formData.buyPrice}
                  onChange={e => setFormData({ ...formData, buyPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Margem de Lucro (%)</label>
                <input
                  required
                  type="number"
                  onFocus={handleInputFocus}
                  value={formData.margin}
                  onChange={e => setFormData({ ...formData, margin: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div className="col-span-2 p-5 bg-blue-50/50 rounded-2xl border border-blue-100 border-dashed flex justify-between items-center mb-4">
                <span className="text-sm text-blue-800 font-semibold uppercase tracking-wider">Venda Estimada:</span>
                <span className="text-2xl font-black text-blue-800">
                  R$ {(formData.buyPrice * (1 + formData.margin / 100)).toFixed(2)}
                </span>
              </div>
              <div className="col-span-2 flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-10 py-3 rounded-2xl bg-blue-600 text-white font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  {editingProduct ? 'Salvar Dados' : 'Criar Registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
