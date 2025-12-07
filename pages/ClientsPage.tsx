
import React, { useEffect, useState } from 'react';
import { getClients, getDevices, updateClient, deleteClient } from '../services/db';
import { Client, Device } from '../types';
import { User, Phone, Mail, Smartphone, Pencil, X, Save, Trash2 } from 'lucide-react';

const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setClients(getClients());
    setDevices(getDevices());
  };

  const getClientDeviceCount = (clientId: string) => devices.filter(d => d.client_id === clientId).length;

  const handleSaveClient = () => {
    if (editingClient) {
      updateClient(editingClient);
      setEditingClient(null);
      refreshData();
    }
  };

  const handleDeleteClient = () => {
    if (editingClient) {
      if (window.confirm('Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.')) {
        deleteClient(editingClient.id);
        setEditingClient(null);
        refreshData();
      }
    }
  };

  return (
    <div className="space-y-6 relative">
      <h2 className="text-3xl font-bold text-slate-100 mb-6">Meus Clientes</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map(client => (
          <div key={client.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm hover:border-slate-500 transition relative group">
            <button 
              onClick={() => setEditingClient(client)}
              className="absolute top-4 right-4 text-slate-500 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition"
              title="Editar Cliente"
            >
              <Pencil size={18} />
            </button>

            <div className="flex items-start justify-between mb-4 pr-8">
               <div className="bg-blue-900/30 p-3 rounded-full">
                 <User className="text-blue-400 w-6 h-6" />
               </div>
               <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full flex items-center gap-1">
                 <Smartphone size={12} /> {getClientDeviceCount(client.id)}
               </span>
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">{client.nome}</h3>
            
            <div className="space-y-2 text-sm text-slate-400">
               <div className="flex items-center gap-2">
                 <Phone size={14} />
                 <span>{client.telefone}</span>
               </div>
               {client.email && (
                 <div className="flex items-center gap-2">
                   <Mail size={14} />
                   <span>{client.email}</span>
                 </div>
               )}
            </div>
            
            {client.observacoes && (
               <p className="mt-4 text-xs text-slate-500 italic border-t border-slate-700 pt-2">
                 "{client.observacoes}"
               </p>
            )}
          </div>
        ))}
      </div>
      
      {clients.length === 0 && (
         <p className="text-slate-500 text-center mt-10">Você ainda não tem clientes cadastrados.</p>
      )}

      {/* Edit Modal */}
      {editingClient && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-xl border border-slate-600 w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-900/50">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Pencil size={18} /> Editar Cliente</h3>
              <button onClick={() => setEditingClient(null)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            
            <div className="p-6 space-y-4">
               <div>
                  <label className="block text-sm text-slate-400 mb-1">Nome Completo</label>
                  <input 
                    value={editingClient.nome} 
                    onChange={e => setEditingClient({...editingClient, nome: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none" 
                  />
               </div>
               <div>
                  <label className="block text-sm text-slate-400 mb-1">Telefone / WhatsApp</label>
                  <input 
                    value={editingClient.telefone} 
                    onChange={e => setEditingClient({...editingClient, telefone: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none" 
                  />
               </div>
               <div>
                  <label className="block text-sm text-slate-400 mb-1">Email</label>
                  <input 
                    value={editingClient.email} 
                    onChange={e => setEditingClient({...editingClient, email: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none" 
                  />
               </div>
               <div>
                  <label className="block text-sm text-slate-400 mb-1">Observações</label>
                  <textarea 
                    value={editingClient.observacoes} 
                    onChange={e => setEditingClient({...editingClient, observacoes: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none h-24" 
                  />
               </div>
            </div>

            <div className="p-4 border-t border-slate-700 bg-slate-900/50 flex justify-between items-center">
               <button 
                  onClick={handleDeleteClient} 
                  className="px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition flex items-center gap-2"
               >
                  <Trash2 size={18} /> Excluir Cliente
               </button>
               
               <div className="flex gap-3">
                 <button onClick={() => setEditingClient(null)} className="px-4 py-2 text-slate-300 hover:text-white transition">Cancelar</button>
                 <button onClick={handleSaveClient} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2">
                    <Save size={18} /> Salvar
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsPage;
