import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  Download, 
  Lock,
  LogOut,
  TrendingUp,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Logo } from './Logo';

interface Activity {
  email: string;
  fullName: string;
  type: string;
  date: string;
}

const AdminPanel: React.FC = () => {
  console.log('AdminPanel componente montado');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<{ activities: Activity[] } | null>(null);
  const [activeTab, setActiveTab] = useState<'users'>('users');

  const fetchStats = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const response = await fetch('/api/admin/stats');
      const data = await response.json();
      if (data.activities) {
        setStats(data);
      }
    } catch (err) {
      if (!silent) console.error('Erro ao carregar dados');
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchStats();
      const interval = setInterval(() => fetchStats(true), 15000); // Poll every 15s
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const trimmedPassword = password.trim();
    console.log('Tentativa de login admin com senha:', trimmedPassword);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmedPassword }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro no servidor' }));
        setError(errorData.error || `Erro ${response.status}`);
        return;
      }

      const data = await response.json();
      console.log('Resposta do login admin:', data);
      if (data.success) {
        setIsLoggedIn(true);
        fetchStats();
      } else {
        setError(data.error || 'Senha incorreta');
      }
    } catch (err: any) {
      console.error('Erro no login admin:', err);
      if (err.name === 'AbortError') {
        setError('O servidor demorou demasiado tempo a responder. Tenta novamente.');
      } else {
        setError('Erro de ligação ao servidor. Verifica a tua internet.');
      }
    } finally {
      setLoading(false);
    }
  };

  const exportLeads = () => {
    window.location.href = '/api/admin/export-leads';
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-[32px] p-10 shadow-xl border border-gray-100"
        >
          <div className="flex flex-col items-center mb-10">
            <Logo className="mb-6" />
            <div className="bg-brand-main/10 w-12 h-12 rounded-xl flex items-center justify-center">
              <Lock className="w-6 h-6 text-brand-main" />
            </div>
          </div>

          <h1 className="text-2xl font-black mb-2 text-center">Acesso Restrito</h1>
          <p className="text-gray-500 mb-8 text-sm text-center">Introduza a senha de administrador para gerir o CRM.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all"
            />
            {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-main text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-accent transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Entrar'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-100 p-6 flex flex-col">
        <div className="mb-12">
          <Logo />
        </div>

        <nav className="space-y-2 flex-1">
          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${activeTab === 'users' ? 'bg-brand-main/10 text-brand-main' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <Users className="w-5 h-5" />
            Utilizadores
          </button>
          <a 
            href="/"
            className="w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-gray-400 hover:bg-gray-50 transition-all mt-8 border-t border-gray-50 pt-8"
          >
            <LayoutDashboard className="w-5 h-5" />
            Voltar para a App
          </a>
        </nav>

        <button 
          onClick={() => setIsLoggedIn(false)}
          className="flex items-center gap-3 p-4 rounded-2xl font-bold text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-10 overflow-auto">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-3xl font-black">CRM de Utilizadores</h1>
              <p className="text-gray-500">Painel de controlo interno IntegraMed</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => fetchStats()}
                disabled={isLoading}
                className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-brand-main hover:bg-gray-50 transition-all shadow-sm"
                title="Atualizar dados"
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              {activeTab === 'users' && (
                <button 
                  onClick={exportLeads}
                  className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-black transition-all"
                >
                  <Download className="w-5 h-5" />
                  Exportar Leads (CSV)
                </button>
              )}
            </div>
          </div>

          <div className="space-y-8">
            {/* Recent Activities Section */}
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/30">
                <h2 className="font-black text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-brand-main" />
                  Atividade Recente
                </h2>
              </div>
              <div className="max-h-[600px] overflow-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-bottom border-gray-100">
                      <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Utilizador</th>
                      <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ação</th>
                      <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.activities?.slice().reverse().map((activity, i) => (
                      <tr key={i} className="border-b border-gray-50 last:border-0">
                        <td className="p-4">
                          <div className="font-bold text-sm">{activity.fullName || 'Anónimo'}</div>
                          <div className="text-[10px] text-gray-400">{activity.email}</div>
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-full uppercase">
                            {activity.type === 'inicio_analise' ? 'Iniciou Análise' : activity.type}
                          </span>
                        </td>
                        <td className="p-4 text-[10px] text-gray-400">
                          {new Date(activity.date).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {(!stats?.activities || stats.activities.length === 0) && (
                      <tr>
                        <td colSpan={3} className="p-10 text-center text-gray-400 text-xs italic">
                          Nenhuma atividade registada.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
