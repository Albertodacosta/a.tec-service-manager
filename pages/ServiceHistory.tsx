
import React, { useEffect, useState } from 'react';
import { getServices, getClients, getDevices } from '../services/db';
import { Service, Client, Device, ServicePriority } from '../types';
import { Search, Eye, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';

const ServiceHistory: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [term, setTerm] = useState('');

  useEffect(() => {
    setServices(getServices().reverse()); // Newest first
    setClients(getClients());
    setDevices(getDevices());
  }, []);

  const getClientName = (id: string) => clients.find(c => c.id === id)?.nome || 'Desconhecido';
  const getDeviceName = (id: string) => {
    const d = devices.find(x => x.id === id);
    return d ? `${d.modelo} (${d.marca})` : 'Desconhecido';
  };

  const filtered = services.filter(s => {
    const cName = getClientName(s.client_id).toLowerCase();
    const dName = getDeviceName(s.device_id).toLowerCase();
    const t = term.toLowerCase();
    return cName.includes(t) || dName.includes(t) || s.id.includes(t);
  });

  return (
    <div className="space-y-6">
       <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-slate-100">Histórico de Serviços</h2>
        <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-3 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Buscar por cliente, modelo ou ID..." 
              value={term}
              onChange={e => setTerm(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
        </div>
      </header>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900 text-slate-200 uppercase font-medium">
              <tr>
                <th className="p-4">Data</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Aparelho</th>
                <th className="p-4">Prioridade</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Valor</th>
                <th className="p-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-slate-700/50 transition">
                  <td className="p-4 whitespace-nowrap">{new Date(s.data).toLocaleDateString()}</td>
                  <td className="p-4 font-medium text-white">{getClientName(s.client_id)}</td>
                  <td className="p-4">{getDeviceName(s.device_id)}</td>
                  <td className="p-4">
                      {s.priority === ServicePriority.LOW ? <span className="text-slate-500">Baixa</span> :
                       s.priority === ServicePriority.HIGH ? <span className="text-red-400 font-bold">Alta</span> :
                       s.priority === ServicePriority.URGENT ? <span className="bg-red-500 text-white px-2 py-0.5 rounded text-xs">Urgente</span> :
                       <span>Normal</span>}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      s.status === 'Concluído' ? 'bg-emerald-500/20 text-emerald-400' :
                      s.status === 'Aberta' ? 'bg-slate-500/20 text-slate-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-4 text-right text-slate-200 font-mono">
                    {s.valor_cobrado > 0 ? `R$ ${s.valor_cobrado.toFixed(2)}` : '-'}
                  </td>
                  <td className="p-4 text-center">
                    <Link to={`/service/${s.id}`} className="inline-flex p-2 hover:bg-slate-600 rounded-full text-blue-400 transition">
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">Nenhum serviço encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ServiceHistory;
