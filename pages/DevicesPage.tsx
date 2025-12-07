
import React, { useEffect, useState } from 'react';
import { getClients, getDevices, updateDevice, deleteDevice } from '../services/db';
import { Client, Device, DeviceType } from '../types';
import { Smartphone, Laptop, Watch, Monitor, Mouse, User, Search, Hash, Cpu, HardDrive, Pencil, X, Save, Trash2 } from 'lucide-react';

const DevicesPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [term, setTerm] = useState('');
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setClients(getClients());
    setDevices(getDevices());
  };

  const getOwnerName = (clientId: string) => {
      return clients.find(c => c.id === clientId)?.nome || 'Desconhecido';
  };

  const getDeviceIcon = (type: DeviceType) => {
    switch(type) {
      case DeviceType.NOTEBOOK: return <Laptop className="text-purple-400" />;
      case DeviceType.PC: return <Monitor className="text-blue-400" />;
      case DeviceType.SMARTWATCH: return <Watch className="text-green-400" />;
      case DeviceType.PERIPHERAL: return <Mouse className="text-orange-400" />;
      default: return <Smartphone className="text-cyan-400" />;
    }
  };

  const handleSaveDevice = () => {
      if (editingDevice) {
          updateDevice(editingDevice);
          setEditingDevice(null);
          refreshData();
      }
  };

  const handleDeleteDevice = () => {
      if (editingDevice) {
          if (window.confirm('Tem certeza que deseja excluir este aparelho? O histórico de serviços pode ficar órfão.')) {
              deleteDevice(editingDevice.id);
              setEditingDevice(null);
              refreshData();
          }
      }
  };

  const filtered = devices.filter(d => 
    d.modelo.toLowerCase().includes(term.toLowerCase()) ||
    d.marca.toLowerCase().includes(term.toLowerCase()) ||
    d.imei.includes(term) ||
    getOwnerName(d.client_id).toLowerCase().includes(term.toLowerCase())
  );

  return (
    <div className="space-y-6 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h2 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <Smartphone className="text-slate-400" />
            Base de Aparelhos
        </h2>
        <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-3 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Buscar modelo, serial ou dono..." 
              value={term}
              onChange={e => setTerm(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
        </div>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(device => (
          <div key={device.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm hover:border-slate-500 transition group relative overflow-hidden">
             <button 
              onClick={() => setEditingDevice(device)}
              className="absolute top-4 right-4 text-slate-500 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition z-10"
              title="Editar Aparelho"
            >
              <Pencil size={18} />
            </button>

            <div className="flex items-start justify-between mb-4 pr-8">
               <div className="flex items-center gap-3">
                   <div className="bg-slate-900 p-2 rounded-lg">
                       {getDeviceIcon(device.type)}
                   </div>
                   <div>
                        <h3 className="text-lg font-bold text-white leading-tight">{device.modelo}</h3>
                        <span className="text-sm text-slate-400 font-medium">{device.marca}</span>
                   </div>
               </div>
               <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-600">
                 {device.cor}
               </span>
            </div>
            
            <div className="space-y-3">
               <div className="flex items-center gap-2 text-slate-400 text-sm bg-slate-900/50 p-2 rounded">
                 <Hash size={14} className="text-slate-500" />
                 <span className="font-mono text-xs">{device.imei || 'S/N Não registrado'}</span>
               </div>

               {/* Tech Specs if available */}
               {(device.cpu || device.ram || device.storage) && (
                   <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                       {device.cpu && <div className="flex items-center gap-1"><Cpu size={12}/> {device.cpu}</div>}
                       {device.storage && <div className="flex items-center gap-1"><HardDrive size={12}/> {device.storage}</div>}
                   </div>
               )}
               
               <div className="flex items-center gap-2 text-slate-300 text-sm border-t border-slate-700 pt-3">
                 <User size={14} />
                 <span>Proprietário: <span className="text-white font-medium">{getOwnerName(device.client_id)}</span></span>
               </div>
            </div>
            
            {device.observacoes && (
                <p className="mt-3 text-xs text-slate-500 italic truncate">
                    Obs: {device.observacoes}
                </p>
            )}
          </div>
        ))}
      </div>
      
      {devices.length === 0 && (
         <p className="text-slate-500 text-center mt-10">Nenhum aparelho registrado ainda.</p>
      )}
      {devices.length > 0 && filtered.length === 0 && (
          <p className="text-slate-500 text-center mt-10">Nenhum aparelho encontrado para a busca.</p>
      )}

      {/* Edit Modal */}
      {editingDevice && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-xl border border-slate-600 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-900/50">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Pencil size={18} /> Editar Aparelho</h3>
              <button onClick={() => setEditingDevice(null)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            
            <div className="p-6 space-y-4 overflow-y-auto">
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm text-slate-400 mb-1">Tipo de Dispositivo</label>
                    <select 
                        value={editingDevice.type} 
                        onChange={e => setEditingDevice({...editingDevice, type: e.target.value as DeviceType})}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none"
                    >
                        {Object.values(DeviceType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm text-slate-400 mb-1">Marca</label>
                    <input 
                      value={editingDevice.marca} 
                      onChange={e => setEditingDevice({...editingDevice, marca: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none" 
                    />
                 </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm text-slate-400 mb-1">Modelo</label>
                    <input 
                      value={editingDevice.modelo} 
                      onChange={e => setEditingDevice({...editingDevice, modelo: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none" 
                    />
                 </div>
                 <div>
                    <label className="block text-sm text-slate-400 mb-1">Cor</label>
                    <input 
                      value={editingDevice.cor} 
                      onChange={e => setEditingDevice({...editingDevice, cor: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none" 
                    />
                 </div>
               </div>

               <div>
                  <label className="block text-sm text-slate-400 mb-1">IMEI / Número de Série</label>
                  <input 
                    value={editingDevice.imei} 
                    onChange={e => setEditingDevice({...editingDevice, imei: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none font-mono" 
                  />
               </div>

               {/* Extended Specs */}
               <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                   <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2"><Cpu size={14}/> Especificações Técnicas</h4>
                   <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-500 mb-1">Processador (CPU)</label>
                            <input value={editingDevice.cpu || ''} onChange={e => setEditingDevice({...editingDevice, cpu: e.target.value})} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm" placeholder="Ex: Intel i5" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-500 mb-1">Memória (RAM)</label>
                            <input value={editingDevice.ram || ''} onChange={e => setEditingDevice({...editingDevice, ram: e.target.value})} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm" placeholder="Ex: 16GB" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-500 mb-1">Armazenamento</label>
                            <input value={editingDevice.storage || ''} onChange={e => setEditingDevice({...editingDevice, storage: e.target.value})} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm" placeholder="Ex: SSD 512GB" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-500 mb-1">Sistema Operacional</label>
                            <input value={editingDevice.os || ''} onChange={e => setEditingDevice({...editingDevice, os: e.target.value})} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm" placeholder="Ex: Windows 11" />
                        </div>
                   </div>
               </div>

               <div>
                   <label className="block text-sm text-slate-400 mb-1">Senha / Padrão</label>
                   <input value={editingDevice.password || ''} onChange={e => setEditingDevice({...editingDevice, password: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white" placeholder="Opcional" />
               </div>

               <div>
                  <label className="block text-sm text-slate-400 mb-1">Observações de Estado Físico</label>
                  <textarea 
                    value={editingDevice.observacoes} 
                    onChange={e => setEditingDevice({...editingDevice, observacoes: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-blue-500 outline-none h-20" 
                  />
               </div>
            </div>

            <div className="p-4 border-t border-slate-700 bg-slate-900/50 flex justify-between items-center">
               <button 
                  onClick={handleDeleteDevice} 
                  className="px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition flex items-center gap-2"
               >
                  <Trash2 size={18} /> Excluir Aparelho
               </button>

               <div className="flex gap-3">
                 <button onClick={() => setEditingDevice(null)} className="px-4 py-2 text-slate-300 hover:text-white transition">Cancelar</button>
                 <button onClick={handleSaveDevice} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2">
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

export default DevicesPage;
