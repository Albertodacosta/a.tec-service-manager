import React, { useEffect, useState } from 'react';
import { getServices, getClients } from '../services/db';
import { Service, ServiceStatus } from '../types';
import { 
  TrendingUp, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  DollarSign 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [totalClients, setTotalClients] = useState(0);

  useEffect(() => {
    setServices(getServices());
    setTotalClients(getClients().length);
  }, []);

  const pending = services.filter(s => s.status === ServiceStatus.OPEN || s.status === ServiceStatus.IN_PROGRESS).length;
  const completed = services.filter(s => s.status === ServiceStatus.COMPLETED).length;
  const revenue = services.reduce((acc, curr) => acc + (curr.valor_cobrado || 0), 0);
  const profit = services.reduce((acc, curr) => acc + (curr.lucro || 0), 0);

  // Data for chart
  const data = [
    { name: 'Aberto', value: services.filter(s => s.status === ServiceStatus.OPEN).length },
    { name: 'Em And.', value: services.filter(s => s.status === ServiceStatus.IN_PROGRESS).length },
    { name: 'Peça', value: services.filter(s => s.status === ServiceStatus.WAITING_PART).length },
    { name: 'Concluído', value: services.filter(s => s.status === ServiceStatus.COMPLETED).length },
  ];

  const COLORS = ['#94a3b8', '#3b82f6', '#f59e0b', '#10b981'];

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-100">Painel de Controle</h2>
        <p className="text-slate-400">Bem-vindo ao A.Tec Manager</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium">Serviços Pendentes</p>
              <h3 className="text-2xl font-bold text-white mt-1">{pending}</h3>
            </div>
            <div className="bg-orange-500/10 p-3 rounded-full">
              <Clock className="w-6 h-6 text-orange-500" />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium">Serviços Concluídos</p>
              <h3 className="text-2xl font-bold text-white mt-1">{completed}</h3>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-full">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium">Receita Total</p>
              <h3 className="text-2xl font-bold text-white mt-1">R$ {revenue.toFixed(2)}</h3>
            </div>
            <div className="bg-blue-500/10 p-3 rounded-full">
              <DollarSign className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Lucro: R$ {profit.toFixed(2)}</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium">Total Clientes</p>
              <h3 className="text-2xl font-bold text-white mt-1">{totalClients}</h3>
            </div>
            <div className="bg-indigo-500/10 p-3 rounded-full">
              <TrendingUp className="w-6 h-6 text-indigo-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xl font-semibold text-slate-200">Ações Rápidas</h3>
            <Link to="/new-service" className="block w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl text-center font-bold transition shadow-lg shadow-blue-900/20">
              Iniciar Novo Serviço
            </Link>
            <Link to="/clients" className="block w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 p-4 rounded-xl text-center font-medium transition">
              Gerenciar Clientes
            </Link>
             <Link to="/history" className="block w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 p-4 rounded-xl text-center font-medium transition">
              Ver Histórico
            </Link>
        </div>

        {/* Chart */}
        <div className="lg:col-span-2 bg-slate-800 p-6 rounded-xl border border-slate-700">
           <h3 className="text-xl font-semibold text-slate-200 mb-6">Status dos Serviços</h3>
           <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                    cursor={{fill: '#334155', opacity: 0.2}}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;