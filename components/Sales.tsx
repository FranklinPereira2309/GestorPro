
import React, { useState, useEffect } from 'react';
import { Product, Sale } from '../types';
import { db } from '../services/db';

interface SalesProps {
  products: Product[];
  onRefresh: () => void;
}

const Sales: React.FC<SalesProps> = ({ products, onRefresh }) => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    productId: '',
    quantity: 1,
    paymentMethod: 'Dinheiro' as Sale['paymentMethod']
  });

  useEffect(() => {
    setSales(db.getSales().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  const handleOpenModal = () => {
    setFormData({ productId: '', quantity: 1, paymentMethod: 'Dinheiro' });
    setError('');
    setIsModalOpen(true);
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value === '0') {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const selectedProduct = products.find(p => p.id === formData.productId);
    if (!selectedProduct) {
      setError('Por favor, selecione um produto.');
      return;
    }

    try {
      db.addSale({
        productId: selectedProduct.id,
        productDescription: selectedProduct.description,
        quantity: formData.quantity,
        unitPrice: selectedProduct.sellPrice,
        paymentMethod: formData.paymentMethod
      });
      
      setIsModalOpen(false);
      setSales(db.getSales().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      onRefresh();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Movimentação de Saída</h2>
          <p className="text-gray-500">Registre novas vendas e consulte o histórico recente.</p>
        </div>
        <button 
          onClick={handleOpenModal}
          className="bg-green-600 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-green-100 hover:bg-green-700 transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Registrar Venda
        </button>
      </div>

      <div className="glass win-shadow rounded-2xl border border-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/50 text-gray-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Data/Hora</th>
                <th className="px-6 py-4">Produto</th>
                <th className="px-6 py-4 text-center">Qtd.</th>
                <th className="px-6 py-4">Vlr. Unitário</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Pagamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white/30">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4 text-gray-500 text-xs">
                    {new Date(sale.createdAt).toLocaleString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{sale.productDescription}</td>
                  <td className="px-6 py-4 text-center font-mono">{sale.quantity}</td>
                  <td className="px-6 py-4">R$ {sale.unitPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 font-bold text-blue-600">R$ {sale.totalPrice.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] rounded font-bold">
                      {sale.paymentMethod}
                    </span>
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    Nenhuma venda registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Venda */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass win-shadow w-full max-w-lg rounded-3xl border border-white p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
               <span className="p-2 bg-green-100 text-green-600 rounded-lg">🛒</span>
               Nova Venda
            </h3>
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 animate-in slide-in-from-top-2">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Produto</label>
                <select
                  required
                  value={formData.productId}
                  onChange={e => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-green-100 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="">Selecione um item...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
                      {p.description} ({p.quantity} em estoque) - R$ {p.sellPrice.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Quantidade</label>
                  <input
                    required
                    type="number"
                    min="1"
                    onFocus={handleInputFocus}
                    value={formData.quantity}
                    onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-green-100 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Meio de Pagamento</label>
                  <select
                    required
                    value={formData.paymentMethod}
                    onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-green-100 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="PIX">PIX</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                  </select>
                </div>
              </div>

              <div className="p-5 bg-green-50/50 rounded-2xl border border-green-100 border-dashed flex justify-between items-center">
                <span className="text-sm text-green-800 font-semibold uppercase tracking-wider">Total da Venda:</span>
                <span className="text-2xl font-black text-green-800">
                  R$ {((products.find(p => p.id === formData.productId)?.sellPrice || 0) * (formData.quantity || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-10 py-3 rounded-2xl bg-green-600 text-white font-bold shadow-xl shadow-green-100 hover:bg-green-700 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Confirmar Venda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
