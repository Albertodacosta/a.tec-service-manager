
import React, { useEffect, useState } from 'react';
import { getServices, getClients, getDevices } from '../services/db';
import { Service, ServiceStatus, Client, Device, ServicePriority } from '../types';
import { Clock, ArrowRight, AlertCircle, PlayCircle, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';

const InProgressServices: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    // Filter only active services
    const active = getServices().filter(s => 
        s.status === ServiceStatus.OPEN || 
        s.status === ServiceStatus.IN_PROGRESS || 
        s.status === ServiceStatus.WAITING_PART
    );
    // Sort priority
    const priorityOrder = { [ServicePriority.URGENT]: 0, [ServicePriority.HIGH]: 1, [ServicePriority.NORMAL]: 2, [ServicePriority.LOW]: 3 };
    active.sort((a, b) => (priorityOrder[a.priority || ServicePriority.NORMAL] || 2) - (priorityOrder[b.priority || ServicePriority.NORMAL] || 2));

    setServices(active);
    setClients(getClients());
    setDevices(getDevices());
  }, []);

  const getClientName = (id: string) => clients.find(c => c.id === id)?.nome || 'Desconhecido';
  const getDeviceName = (id: string) => {
    const d = devices.find(x => x.id === id);
    return d ? `${d.modelo} (${d.marca})` : 'Desconhecido';
  };

  const getStatusColor = (status: ServiceStatus) => {
      switch(status) {
          case ServiceStatus.OPEN: return 'bg-slate-600 text-white';
          case ServiceStatus.IN_PROGRESS: return 'bg-blue-600 text-white';
          case ServiceStatus.WAITING_PART: return 'bg-orange-500 text-white';
          default: return 'bg-slate-700';
      }
  };

  const getPriorityBadge = (priority?: ServicePriority) => {
      const p = priority || ServicePriority.NORMAL;
      if (p === ServicePriority.LOW) return <span className="text-xs font-bold text-slate-500 flex items-center gap-1"><Flag size={12}/> Baixa Prioridade</span>;
      if (p === ServicePriority.HIGH) return <span className="text-xs font-bold text-red-400 flex items-center gap-1"><Flag size={12}/> Alta Prioridade</span>;
      if (p === ServicePriority.URGENT) return <span className="text-xs font-bold text-red-600 bg-red-100/10 px-2 py-1 rounded flex items-center gap-1"><AlertCircle size={12}/> URGENTE</span>;
      return null;
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3 mb-8">
        <Clock className="w-8 h-8 text-blue-400" />
        <div>
            <h2 className="text-3xl font-bold text-slate-100">Serviços em Andamento</h2>
            <p className="text-slate-400">Gerencie sua fila de trabalho ativa.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {services.map(s => (
          <div key={s.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
             <div className="flex-1">
                 <div className="flex items-center gap-3 mb-2">
                     <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(s.status)}`}>
                         {s.status}
                     </span>
                     <span className="text-slate-500 text-xs">{new Date(s.data).toLocaleDateString()}</span>
                     {getPriorityBadge(s.priority)}
                 </div>
                 <h3 className="text-xl font-bold text-white mb-1">{getDeviceName(s.device_id)}</h3>
                 <p className="text-slate-400 flex items-center gap-2"><span className="w-2 h-2 bg-slate-500 rounded-full"></span> {getClientName(s.client_id)}</p>
                 {s.risco === 'Alto' && (
                     <p className="mt-2 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={12} /> Risco Técnico Alto</p>
                 )}
             </div>

             <div className="flex items-center gap-3 w-full md:w-auto">
                 <Link to={`/new-service/${s.id}`} className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition">
                     <PlayCircle size={18} /> Continuar
                 </Link>
             </div>
          </div>
        ))}
        
        {services.length === 0 && (
            <div className="text-center py-16 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
                <p className="text-slate-400 text-lg mb-4">Nenhum serviço pendente no momento.</p>
                <Link to="/new-service" className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300">
                    Iniciar novo atendimento <ArrowRight size={16} />
                </Link>
            </div>
        )}
      </div>
    </div>
  );
};

export default InProgressServices;
