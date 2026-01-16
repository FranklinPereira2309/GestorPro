
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import { db } from './services/db';
import { Product, User } from './types';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'sales'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setProducts(db.getProducts());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const authenticatedUser = db.authenticate(email, password);
    if (authenticatedUser) {
      setUser(authenticatedUser);
      setIsLoggedIn(true);
    } else {
      setError('E-mail ou senha incorretos.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const newUser = db.registerUser(name, email, password);
      setUser(newUser);
      setIsLoggedIn(true);
    } catch (err: any) {
      setError(err.message || 'Erro ao cadastrar usuário.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setEmail('');
    setPassword('');
    setName('');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="glass win-shadow w-full max-w-md p-8 rounded-3xl border border-white flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-blue-200 mb-4 transition-transform hover:scale-110">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">GestorPro</h1>
            <p className="text-gray-500 font-medium">{isRegistering ? 'Crie sua conta agora' : 'Controle de Estoque Profissional'}</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium animate-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            {isRegistering && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Nome Completo</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">E-mail de acesso</label>
              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="exemplo@gestorpro.com"
                className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Senha</label>
              <input
                required
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <button
              type="submit"
              className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-200 hover:bg-blue-700 hover:scale-[1.01] active:scale-[0.99] transition-all mt-2"
            >
              {isRegistering ? 'Finalizar Cadastro' : 'Entrar no Sistema'}
            </button>
          </form>

          <div className="text-center space-y-4">
            <button 
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
              }}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
            >
              {isRegistering ? 'Já possui conta? Faça Login' : 'Não tem conta? Cadastre-se agora'}
            </button>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest">Ambiente Local Seguro - GestorPro v3.0</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50/50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user!} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 overflow-auto p-8 lg:p-12 relative">
        <div className="max-w-7xl mx-auto h-full">
          {activeTab === 'dashboard' && <Dashboard products={products} />}
          {activeTab === 'inventory' && <Inventory products={products} onRefresh={refreshData} />}
          {activeTab === 'sales' && <Sales products={products} onRefresh={refreshData} />}
        </div>
      </main>
    </div>
  );
};

export default App;
