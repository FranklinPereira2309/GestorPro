
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Product, Sale } from '../types';
import { getInventoryInsights } from '../services/geminiService';
import { db } from '../services/db';

interface DashboardProps {
  products: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ products }) => {
  const [aiInsight, setAiInsight] = useState<string>("Carregando insights da IA...");
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    setSales(db.getSales());
  }, []);

  useEffect(() => {
    const fetchInsights = async () => {
      const insight = await getInventoryInsights(products);
      setAiInsight(insight);
    };
    fetchInsights();
  }, [products]);

  const stats = {
    totalItems: products.length,
    totalStockValue: products.reduce((acc, p) => acc + (p.buyPrice * p.quantity), 0),
    lowStock: products.filter(p => p.quantity <= p.minStock).length,
    totalRevenue: sales.reduce((acc, s) => acc + s.totalPrice, 0),
    avgMargin: products.length ? products.reduce((acc, p) => acc + p.margin, 0) / products.length : 0
  };

  const chartData = products
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 8)
    .map(p => ({
      name: p.description.length > 15 ? p.description.substring(0, 12) + '...' : p.description,
      quantity: p.quantity,
      status: p.quantity <= p.minStock ? 'Crítico' : 'Normal'
    }));

  const paymentData = Array.from(new Set(sales.map(s => s.paymentMethod))).map(method => ({
    name: method,
    value: sales.filter(s => s.paymentMethod === method).reduce((acc, curr) => acc + curr.totalPrice, 0)
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Resumo de Performance</h2>
          <p className="text-gray-500">Acompanhe seu estoque e faturamento em tempo real.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Faturamento Total', value: `R$ ${stats.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: '💰', color: 'green' },
          { label: 'Total de Produtos', value: stats.totalItems, icon: '📦', color: 'blue' },
          { label: 'Valor em Estoque', value: `R$ ${stats.totalStockValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: '🏛️', color: 'slate' },
          { label: 'Estoque Crítico', value: stats.lowStock, icon: '⚠️', color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="glass win-shadow p-6 rounded-2xl border border-white flex flex-col gap-2">
            <span className="text-2xl">{stat.icon}</span>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</span>
            <span className="text-2xl font-bold text-gray-800">{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass win-shadow p-6 rounded-2xl border border-white">
          <h3 className="text-lg font-semibold mb-6 text-gray-700">Produtos com Maior Estoque</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="quantity" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.status === 'Crítico' ? '#f59e0b' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass win-shadow p-6 rounded-2xl border border-white flex flex-col">
          <h3 className="text-lg font-semibold mb-6 text-gray-700">Faturamento por Pagamento</h3>
          <div className="h-[200px] mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   formatter={(value: number) => `R$ ${value.toFixed(2)}`}
                   contentStyle={{ borderRadius: '12px', border: 'none' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {paymentData.map((entry, index) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-gray-600">{entry.name}</span>
                </div>
                <span className="font-bold text-gray-800">R$ {entry.value.toFixed(2)}</span>
              </div>
            ))}
            {paymentData.length === 0 && <p className="text-center text-gray-400 text-xs py-4">Nenhuma venda registrada.</p>}
          </div>
        </div>
      </div>

      <div className="glass win-shadow p-6 rounded-2xl border border-white">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-purple-100 rounded-lg">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700">IA Insight - Análise Inteligente</h3>
        </div>
        <div className="text-gray-600 text-sm leading-relaxed bg-white/40 p-5 rounded-xl border border-gray-100 border-dashed">
          {aiInsight.split('\n').map((line, i) => (
            <p key={i} className="mb-1">{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
