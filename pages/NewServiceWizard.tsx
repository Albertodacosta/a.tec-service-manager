
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Camera, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Smartphone, 
  Laptop,
  Watch,
  Monitor,
  Mouse,
  User, 
  AlertTriangle,
  Save,
  MessageCircle,
  Loader,
  Wrench,
  Battery,
  Cpu,
  HardDrive,
  UserPlus,
  Ghost
} from 'lucide-react';
import { 
  getClients, 
  addClient, 
  getDevices, 
  addDevice, 
  createNewService, 
  saveService,
  getServiceById,
  getOrAddAnonymousClient,
  ANONYMOUS_CLIENT_ID
} from '../services/db';
import { 
  Client, 
  Device, 
  Service, 
  ServiceStatus, 
  ChecklistItem,
  Photo,
  DeviceType,
  ServiceCategory,
  ServicePriority
} from '../types';

const NewServiceWizard: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [newClientMode, setNewClientMode] = useState(false);
  
  const [clientDevices, setClientDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [newDeviceMode, setNewDeviceMode] = useState(false);
  
  // Service Type Selection State
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>(ServiceCategory.SCREEN);

  const [currentService, setCurrentService] = useState<Service | null>(null);

  // Forms State
  const [clientForm, setClientForm] = useState({ nome: '', telefone: '', email: '', observacoes: '' });
  
  // Extended Device Form
  const [deviceForm, setDeviceForm] = useState<Partial<Device>>({ 
    type: DeviceType.SMARTPHONE,
    marca: '', 
    modelo: '', 
    cor: '', 
    imei: '', 
    observacoes: '',
    cpu: '',
    ram: '',
    storage: '',
    os: '',
    password: ''
  });

  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  
  // Financials
  const [financials, setFinancials] = useState({ peca: '', cobrado: '', notas: '' });
  const [riskAssessment, setRiskAssessment] = useState({ level: 'Baixo', notes: '', humidity: false, industrialGlue: false, warpedFrame: false, shortFlex: false, openedBefore: false });

  // Hydrate data if ID provided
  useEffect(() => {
    setClients(getClients());

    if (id) {
        setLoading(true);
        const existingService = getServiceById(id);
        if (existingService) {
            setCurrentService(existingService);
            setChecklist(existingService.checklist);
            setSelectedCategory(existingService.service_category || ServiceCategory.SCREEN);
            
            // Financials
            setFinancials({
                peca: existingService.custo_peca > 0 ? existingService.custo_peca.toString() : '',
                cobrado: existingService.valor_cobrado > 0 ? existingService.valor_cobrado.toString() : '',
                notas: existingService.notas_gerais
            });

            // Risk
            setRiskAssessment({
                level: existingService.risco,
                notes: existingService.notas_risco.replace(/\[.*?\]/g, '').trim(),
                humidity: existingService.risk_details?.humidity || false,
                industrialGlue: existingService.risk_details?.industrialGlue || false,
                warpedFrame: existingService.risk_details?.warpedFrame || false,
                shortFlex: existingService.risk_details?.shortFlex || false,
                openedBefore: existingService.risk_details?.openedBefore || false
            });

            // Fetch relations
            const allClients = getClients();
            const client = allClients.find(c => c.id === existingService.client_id);
            if (client) {
                setSelectedClient(client);
                const devices = getDevices(client.id);
                setClientDevices(devices);
                const device = devices.find(d => d.id === existingService.device_id);
                if (device) setSelectedDevice(device);
            }

            // Determine Step
            if (existingService.status === ServiceStatus.COMPLETED) {
                setStep(6);
            } else if (existingService.status === ServiceStatus.IN_PROGRESS) {
                setStep(5);
            } else if (existingService.status === ServiceStatus.WAITING_PART) {
                setStep(4);
            } else {
                setStep(3); // Default for Open
            }
        }
        setLoading(false);
    }
  }, [id]);

  // Helpers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, stage: string) => {
    if (!currentService || !e.target.files?.[0]) return;
    
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      const newPhoto: Photo = {
        id: Math.random().toString(36).substr(2, 9),
        service_id: currentService.id,
        etapa: stage,
        url_da_foto: reader.result as string,
        timestamp: Date.now()
      };
      const updatedService = {
        ...currentService,
        photos: [...currentService.photos, newPhoto]
      };
      setCurrentService(updatedService);
      saveService(updatedService);
    };
    reader.readAsDataURL(file);
  };

  const toggleChecklistItem = (itemId: string) => {
    if (!currentService) return;
    
    const newChecklist = checklist.map(i => {
      if (i.id === itemId) return { ...i, concluido: !i.concluido };
      return i;
    });
    
    setChecklist(newChecklist);
    const updatedService = { ...currentService, checklist: newChecklist };
    setCurrentService(updatedService);
    saveService(updatedService);
  };

  // --- Step Handlers ---

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
    setClientDevices(getDevices(client.id));
    setStep(2);
  };

  const handleSkipClient = () => {
    const anonymous = getOrAddAnonymousClient();
    setSelectedClient(anonymous);
    setClientDevices(getDevices(anonymous.id));
    setStep(2);
  };

  const startSmartCreateClient = () => {
      setClientForm({ ...clientForm, nome: searchTerm });
      setNewClientMode(true);
  };

  const handleCreateClient = () => {
    if (!clientForm.nome) return alert("Nome é obrigatório");
    const newC = addClient(clientForm);
    setSelectedClient(newC);
    setClients(getClients()); // refresh
    setClientDevices([]);
    setStep(2);
  };

  const handleDeviceSelect = (device: Device) => {
    setSelectedDevice(device);
    setStep(2.5); // Go to Service Type Selection
  };

  const handleCreateDevice = () => {
    if (!selectedClient) return;
    if (!deviceForm.modelo) return alert("Modelo é obrigatório");
    
    const newD = addDevice({ 
        ...deviceForm as any, 
        client_id: selectedClient.id 
    });
    setSelectedDevice(newD);
    setStep(2.5); // Go to Service Type Selection
  };

  const handleServiceTypeSelect = (category: ServiceCategory) => {
    if (!selectedClient || !selectedDevice) return;
    setSelectedCategory(category);
    
    // Initialize service with specific checklist
    const svc = createNewService(selectedClient.id, selectedDevice.id, category);
    setCurrentService(svc);
    setChecklist(svc.checklist);
    saveService(svc);
    
    setStep(3);
  };

  const finishDryTest = () => {
    if(!currentService) return;
    // Save risk
    const updated: Service = { 
        ...currentService, 
        risco: riskAssessment.level, 
        risk_details: {
            humidity: riskAssessment.humidity,
            industrialGlue: riskAssessment.industrialGlue,
            warpedFrame: riskAssessment.warpedFrame,
            shortFlex: riskAssessment.shortFlex,
            openedBefore: riskAssessment.openedBefore
        },
        notas_risco: `${riskAssessment.notes} ${riskAssessment.humidity ? '[Umidade]' : ''} ${riskAssessment.industrialGlue ? '[Cola Ind.]' : ''} ${riskAssessment.warpedFrame ? '[Empenado]' : ''}`.trim()
    };
    setCurrentService(updated);
    saveService(updated);
    setStep(4); // Decision
  };

  const handleDecision = (proceed: boolean) => {
    if (!currentService) return;
    if (proceed) {
      const updated = { ...currentService, status: ServiceStatus.IN_PROGRESS };
      setCurrentService(updated);
      saveService(updated);
      setStep(5);
    } else {
      const updated = { ...currentService, status: ServiceStatus.WAITING_PART };
      setCurrentService(updated);
      saveService(updated);
      // Generate Whatsapp Link
      const msg = `Olá ${selectedClient?.nome}, aqui é da Assistência. Analisamos seu ${selectedDevice?.modelo}. Precisamos encomendar peça ou autorização. Risco: ${currentService.risco}.`;
      const url = `https://wa.me/55${selectedClient?.telefone.replace(/\D/g,'')}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
      navigate('/');
    }
  };

  const handleFinishService = () => {
    if (!currentService) return;
    const custo = parseFloat(financials.peca) || 0;
    const valor = parseFloat(financials.cobrado) || 0;
    
    const finalService: Service = {
      ...currentService,
      status: ServiceStatus.COMPLETED,
      checklist: checklist,
      custo_peca: custo,
      valor_cobrado: valor,
      lucro: valor - custo,
      notas_gerais: financials.notas
    };
    
    saveService(finalService);
    navigate(`/service/${finalService.id}`);
  };

  // --- RENDERERS ---

  const renderStep1_Client = () => {
      const filteredClients = clients.filter(c => c.nome.toLowerCase().includes(searchTerm.toLowerCase()) || c.telefone.includes(searchTerm));
      
      return (
        <div className="space-y-6 animate-fade-in">
          <h2 className="text-2xl font-bold flex items-center gap-2"><User /> Selecionar Cliente</h2>
          
          {!newClientMode ? (
            <>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Buscar cliente..." 
                  value={searchTerm}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="grid gap-3 max-h-96 overflow-y-auto">
                {filteredClients.map(c => (
                  <div key={c.id} onClick={() => handleClientSelect(c)} className="bg-slate-800 p-4 rounded-lg border border-slate-700 hover:border-blue-500 cursor-pointer transition flex justify-between items-center group">
                    <div>
                      <h3 className="font-bold text-white flex items-center gap-2">
                        {c.id === ANONYMOUS_CLIENT_ID && <Ghost size={14} className="text-slate-500"/>}
                        {c.nome}
                      </h3>
                      <p className="text-sm text-slate-400">{c.telefone}</p>
                    </div>
                    <ChevronRight className="text-slate-600 group-hover:text-blue-500" />
                  </div>
                ))}

                {/* Smart Creation Suggestion */}
                {filteredClients.length === 0 && searchTerm.length > 0 && (
                     <button onClick={startSmartCreateClient} className="w-full bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 p-4 rounded-lg border border-dashed border-blue-500/50 flex items-center justify-center gap-2 transition">
                        <UserPlus size={20} />
                        Criar cliente "{searchTerm}" agora
                     </button>
                )}
              </div>

              <div className="flex gap-4 pt-4 border-t border-slate-800">
                  <button onClick={() => setNewClientMode(true)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-bold flex items-center justify-center gap-2">
                    <Check /> Novo Cliente
                  </button>
                  <button onClick={handleSkipClient} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 p-3 rounded-lg font-medium flex items-center justify-center gap-2">
                    <Ghost size={18} /> Pular / Sem Cliente
                  </button>
              </div>
              <p className="text-xs text-center text-slate-500 mt-2">Aparelhos sem cliente terão <span className="text-yellow-500 font-bold">Prioridade Baixa</span>.</p>
            </>
          ) : (
            <div className="space-y-4 bg-slate-800 p-6 rounded-lg border border-slate-700">
              <input value={clientForm.nome} onChange={e => setClientForm({...clientForm, nome: e.target.value})} placeholder="Nome Completo" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
              <input value={clientForm.telefone} onChange={e => setClientForm({...clientForm, telefone: e.target.value})} placeholder="Telefone (WhatsApp)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
              <input value={clientForm.email} onChange={e => setClientForm({...clientForm, email: e.target.value})} placeholder="Email (Opcional)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
              <textarea value={clientForm.observacoes} onChange={e => setClientForm({...clientForm, observacoes: e.target.value})} placeholder="Observações" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white h-24" />
              <div className="flex gap-3">
                 <button onClick={() => setNewClientMode(false)} className="flex-1 bg-slate-700 text-white p-3 rounded-lg">Cancelar</button>
                 <button onClick={handleCreateClient} className="flex-1 bg-blue-600 text-white p-3 rounded-lg font-bold">Salvar Cliente</button>
              </div>
            </div>
          )}
        </div>
      );
  };

  const getDeviceIcon = (type: DeviceType) => {
    switch(type) {
      case DeviceType.NOTEBOOK: return <Laptop />;
      case DeviceType.PC: return <Monitor />;
      case DeviceType.SMARTWATCH: return <Watch />;
      case DeviceType.PERIPHERAL: return <Mouse />;
      default: return <Smartphone />;
    }
  };

  const renderStep2_Device = () => (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Smartphone /> Selecionar Dispositivo</h2>
      <p className="text-slate-400">Cliente: <span className="text-white font-bold">{selectedClient?.nome}</span></p>

      {!newDeviceMode ? (
        <>
           <div className="grid gap-3">
            {clientDevices.map(d => (
              <div key={d.id} onClick={() => handleDeviceSelect(d)} className="bg-slate-800 p-4 rounded-lg border border-slate-700 hover:border-blue-500 cursor-pointer transition flex justify-between items-center group">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-700 p-3 rounded-full text-slate-300">
                    {getDeviceIcon(d.type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{d.modelo} - {d.marca}</h3>
                    <p className="text-sm text-slate-400">{d.type} | {d.imei ? `IMEI/Serial: ${d.imei}` : ''}</p>
                  </div>
                </div>
                <ChevronRight className="text-slate-600 group-hover:text-blue-500" />
              </div>
            ))}
            {clientDevices.length === 0 && <p className="text-slate-500 py-4">Este cliente não tem aparelhos registrados.</p>}
          </div>
          <button onClick={() => setNewDeviceMode(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-bold flex items-center justify-center gap-2">
            <Check /> Registrar Novo Dispositivo
          </button>
        </>
      ) : (
        <div className="space-y-4 bg-slate-800 p-6 rounded-lg border border-slate-700">
           {/* Device Type Selector */}
           <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
              {Object.values(DeviceType).map(t => (
                <button 
                  key={t}
                  onClick={() => setDeviceForm({...deviceForm, type: t})}
                  className={`p-2 rounded text-sm border ${deviceForm.type === t ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-900 text-slate-400 border-slate-700'}`}
                >
                  {t}
                </button>
              ))}
           </div>

           <div className="grid grid-cols-2 gap-4">
            <input value={deviceForm.marca} onChange={e => setDeviceForm({...deviceForm, marca: e.target.value})} placeholder="Marca" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
            <input value={deviceForm.modelo} onChange={e => setDeviceForm({...deviceForm, modelo: e.target.value})} placeholder="Modelo" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
           </div>
           
           <div className="grid grid-cols-2 gap-4">
             <input value={deviceForm.cor} onChange={e => setDeviceForm({...deviceForm, cor: e.target.value})} placeholder="Cor" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
             <input value={deviceForm.imei} onChange={e => setDeviceForm({...deviceForm, imei: e.target.value})} placeholder="IMEI / Nº Série" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
           </div>

           {/* Conditional Fields based on Type */}
           {(deviceForm.type === DeviceType.NOTEBOOK || deviceForm.type === DeviceType.PC) && (
              <div className="grid grid-cols-2 gap-4 animate-fade-in">
                  <input value={deviceForm.cpu} onChange={e => setDeviceForm({...deviceForm, cpu: e.target.value})} placeholder="Processador (Ex: i5)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
                  <input value={deviceForm.ram} onChange={e => setDeviceForm({...deviceForm, ram: e.target.value})} placeholder="RAM (Ex: 8GB)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
                  <input value={deviceForm.storage} onChange={e => setDeviceForm({...deviceForm, storage: e.target.value})} placeholder="Armazenamento (SSD/HD)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
                  <input value={deviceForm.os} onChange={e => setDeviceForm({...deviceForm, os: e.target.value})} placeholder="Sistema (Win 10/11)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />
              </div>
           )}

           <input value={deviceForm.password} onChange={e => setDeviceForm({...deviceForm, password: e.target.value})} placeholder="Senha / Padrão de Desbloqueio" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white" />

           <textarea value={deviceForm.observacoes} onChange={e => setDeviceForm({...deviceForm, observacoes: e.target.value})} placeholder="Estado físico (riscos, trincos, parafusos faltando...)" className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white h-24" />
           
           <div className="flex gap-3">
             <button onClick={() => setNewDeviceMode(false)} className="flex-1 bg-slate-700 text-white p-3 rounded-lg">Cancelar</button>
             <button onClick={handleCreateDevice} className="flex-1 bg-blue-600 text-white p-3 rounded-lg font-bold">Salvar Dispositivo</button>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep2_5_ServiceType = () => (
    <div className="space-y-6 animate-fade-in">
       <h2 className="text-2xl font-bold flex items-center gap-2"><Wrench /> Selecionar Tipo de Serviço</h2>
       <p className="text-slate-400">O que faremos no <span className="text-white font-bold">{selectedDevice?.modelo}</span> hoje?</p>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.values(ServiceCategory).map(cat => (
             <button 
                key={cat}
                onClick={() => handleServiceTypeSelect(cat)}
                className="bg-slate-800 p-4 rounded-xl border border-slate-700 hover:border-blue-500 hover:bg-slate-700 transition text-left flex items-center gap-3"
             >
                <div className="bg-blue-900/30 p-2 rounded-lg text-blue-400">
                    {cat === ServiceCategory.SCREEN ? <Smartphone /> :
                     cat === ServiceCategory.BATTERY ? <Battery /> :
                     cat === ServiceCategory.BOARD_REPAIR ? <Cpu /> :
                     cat === ServiceCategory.STORAGE ? <HardDrive /> :
                     <Wrench />}
                </div>
                <span className="font-medium text-white">{cat}</span>
             </button>
          ))}
       </div>
       <button onClick={() => setStep(2)} className="text-slate-500 hover:text-white mt-4">Voltar</button>
    </div>
  );

  const renderPhotoGrid = (stage: string) => (
    <div className="mt-4">
        <label className="block w-full bg-slate-700 hover:bg-slate-600 text-white text-center py-3 rounded cursor-pointer transition border border-dashed border-slate-500">
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e, stage)} />
            <span className="flex items-center justify-center gap-2"><Camera className="w-5 h-5" /> Adicionar Foto ({stage})</span>
        </label>
        <div className="grid grid-cols-3 gap-2 mt-3">
            {currentService?.photos.filter(p => p.etapa === stage).map(p => (
                <div key={p.id} className="aspect-square bg-slate-900 rounded overflow-hidden border border-slate-700 relative group">
                    <img src={p.url_da_foto} alt="Evidence" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-xs text-white">
                        {new Date(p.timestamp).toLocaleTimeString()}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );

  const renderStep3_Checklist = () => (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Checklist Inicial & Testes</h2>
             <div className="flex flex-col items-end">
                <span className="text-xs bg-blue-900 text-blue-200 px-2 py-1 rounded">{currentService?.service_category}</span>
                {currentService?.priority === ServicePriority.LOW && (
                    <span className="text-[10px] text-yellow-500 font-bold uppercase mt-1">Prioridade Baixa</span>
                )}
            </div>
        </div>
        
        {/* Visual */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-bold text-lg mb-3 text-blue-400">1. Inspeção Inicial</h3>
            <div className="space-y-2">
                {checklist.filter(i => i.category === 'initial').map(item => (
                    <label key={item.id} className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer">
                        <input type="checkbox" checked={item.concluido} onChange={() => toggleChecklistItem(item.id)} className="w-5 h-5 rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-900" />
                        <span>{item.item}</span>
                    </label>
                ))}
            </div>
            {renderPhotoGrid('Inicial')}
        </div>

        {/* Dry Test */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-bold text-lg mb-3 text-blue-400">2. Testes Pré-Execução</h3>
            <div className="space-y-2">
                {checklist.filter(i => i.category === 'dry_test').map(item => (
                    <label key={item.id} className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer">
                        <input type="checkbox" checked={item.concluido} onChange={() => toggleChecklistItem(item.id)} className="w-5 h-5 rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-900" />
                        <span>{item.item}</span>
                    </label>
                ))}
            </div>
             {renderPhotoGrid('TesteSeco')}
        </div>

        {/* Risk */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 border-l-4 border-l-yellow-500">
            <h3 className="font-bold text-lg mb-3 text-yellow-500 flex items-center gap-2"><AlertTriangle /> Avaliação de Riscos</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
                 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={riskAssessment.humidity} onChange={e => setRiskAssessment({...riskAssessment, humidity: e.target.checked})} className="rounded bg-slate-900" /> Umidade</label>
                 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={riskAssessment.industrialGlue} onChange={e => setRiskAssessment({...riskAssessment, industrialGlue: e.target.checked})} className="rounded bg-slate-900" /> Cola Industrial</label>
                 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={riskAssessment.warpedFrame} onChange={e => setRiskAssessment({...riskAssessment, warpedFrame: e.target.checked})} className="rounded bg-slate-900" /> Carcaça Danificada</label>
                 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={riskAssessment.shortFlex} onChange={e => setRiskAssessment({...riskAssessment, shortFlex: e.target.checked})} className="rounded bg-slate-900" /> Comp. em Curto</label>
                 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={riskAssessment.openedBefore} onChange={e => setRiskAssessment({...riskAssessment, openedBefore: e.target.checked})} className="rounded bg-slate-900" /> Já aberto antes</label>
            </div>
            
            <label className="block text-sm mb-1">Nível de Risco Geral</label>
            <select value={riskAssessment.level} onChange={e => setRiskAssessment({...riskAssessment, level: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white mb-3">
                <option value="Baixo">Baixo</option>
                <option value="Médio">Médio</option>
                <option value="Alto">Alto</option>
            </select>
            <textarea value={riskAssessment.notes} onChange={e => setRiskAssessment({...riskAssessment, notes: e.target.value})} placeholder="Notas adicionais de risco..." className="w-full bg-slate-900 border border-slate-600 rounded p-2 h-20 text-white" />
        </div>

        <button onClick={finishDryTest} className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-bold text-lg shadow-lg">
            Finalizar Análise e Decidir
        </button>
    </div>
  );

  const renderStep4_Decision = () => (
    <div className="flex flex-col items-center justify-center py-10 space-y-8 animate-fade-in text-center">
        <h2 className="text-3xl font-bold">Decisão Técnica</h2>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full max-w-md">
            <p className="text-slate-400 mb-2">Risco Identificado</p>
            <p className={`text-2xl font-bold ${currentService?.risco === 'Alto' ? 'text-red-500' : currentService?.risco === 'Médio' ? 'text-yellow-500' : 'text-green-500'}`}>{currentService?.risco}</p>
            <p className="mt-4 text-slate-300 italic">"{currentService?.notas_risco || 'Sem observações'}"</p>
        </div>

        <div className="grid w-full max-w-md gap-4">
             <button onClick={() => handleDecision(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3">
                <Check /> Executar Serviço
            </button>
            <button onClick={() => handleDecision(false)} className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 border border-slate-600">
                <MessageCircle /> Pausar / Avisar Cliente
            </button>
             <button onClick={() => setStep(3)} className="text-slate-500 text-sm hover:underline">
                Voltar e revisar checklist
            </button>
        </div>
    </div>
  );

  const renderStep5_Execution = () => (
    <div className="space-y-6 animate-fade-in">
        <h2 className="text-2xl font-bold">Execução do Serviço</h2>
        <p className="text-slate-400">Documente as etapas principais com fotos.</p>

        <div className="space-y-4">
             <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <h3 className="font-bold text-lg mb-3">Etapas de Execução</h3>
                <div className="space-y-2">
                    {checklist.filter(i => i.category === 'execution').map(item => (
                        <label key={item.id} className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer">
                            <input type="checkbox" checked={item.concluido} onChange={() => toggleChecklistItem(item.id)} className="w-5 h-5 rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-900" />
                            <span className="font-medium text-lg">{item.item}</span>
                        </label>
                    ))}
                </div>
                {renderPhotoGrid('Execução')}
             </div>
        </div>

        <div className="flex gap-4 mt-6">
             <button onClick={() => setStep(4)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-lg">
                Voltar
            </button>
            <button onClick={() => setStep(6)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-bold text-lg">
                Ir para Finalização
            </button>
        </div>
    </div>
  );

  const renderStep6_Final = () => (
    <div className="space-y-6 animate-fade-in">
        <h2 className="text-2xl font-bold text-emerald-400">Finalização</h2>
        
        {/* Checklist Final */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-bold text-lg mb-3">Testes Finais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {checklist.filter(i => i.category === 'final').map(item => (
                    <label key={item.id} className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer">
                        <input type="checkbox" checked={item.concluido} onChange={() => toggleChecklistItem(item.id)} className="w-5 h-5 rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-900" />
                        <span>{item.item}</span>
                    </label>
                ))}
            </div>
            {renderPhotoGrid('Final')}
        </div>

        {/* Financials */}
         <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2"><Smartphone /> Fechamento Financeiro</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-sm text-slate-400 mb-1">Custo da Peça (R$)</label>
                    <input type="number" value={financials.peca} onChange={e => setFinancials({...financials, peca: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white" placeholder="0.00" />
                </div>
                <div>
                    <label className="block text-sm text-slate-400 mb-1">Valor Cobrado (R$)</label>
                    <input type="number" value={financials.cobrado} onChange={e => setFinancials({...financials, cobrado: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white" placeholder="0.00" />
                </div>
            </div>
            <div className="bg-slate-900 p-3 rounded mb-4">
                <p className="text-sm text-slate-400">Lucro Estimado</p>
                <p className="text-xl font-bold text-emerald-500">R$ {((parseFloat(financials.cobrado) || 0) - (parseFloat(financials.peca) || 0)).toFixed(2)}</p>
            </div>
            <textarea value={financials.notas} onChange={e => setFinancials({...financials, notas: e.target.value})} placeholder="Notas finais do serviço..." className="w-full bg-slate-900 border border-slate-600 rounded p-2 h-20 text-white" />
         </div>

         <div className="flex gap-4">
             <button onClick={() => setStep(5)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-lg">
                Voltar
            </button>
            <button onClick={handleFinishService} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2">
                <Save /> Concluir Serviço
            </button>
         </div>
    </div>
  );

  if (loading) return <div className="p-10 text-center"><Loader className="animate-spin mx-auto text-blue-500" /> Carregando serviço...</div>;

  return (
    <div className="max-w-3xl mx-auto pb-20">
      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-8 text-sm font-medium text-slate-400 px-2 overflow-x-auto whitespace-nowrap gap-4">
         <span className={step >= 1 ? 'text-blue-500' : ''}>1. Cliente</span>
         <span className={step >= 2 ? 'text-blue-500' : ''}>2. Dispositivo</span>
         <span className={step >= 2.5 ? 'text-blue-500' : ''}>3. Tipo</span>
         <span className={step >= 3 ? 'text-blue-500' : ''}>4. Análise</span>
         <span className={step >= 5 ? 'text-blue-500' : ''}>5. Execução</span>
         <span className={step >= 6 ? 'text-blue-500' : ''}>6. Fim</span>
      </div>
      
      {/* Re-editing header info */}
      {id && selectedDevice && (
          <div className="mb-6 bg-blue-900/20 border border-blue-900/50 p-4 rounded-lg flex justify-between items-center">
              <div>
                  <h3 className="text-blue-400 text-sm font-bold uppercase">Editando Serviço</h3>
                  <p className="text-white font-medium">{selectedDevice.modelo} - {selectedClient?.nome}</p>
              </div>
              <div className="text-right text-xs text-slate-400">
                  <p>Status: {currentService?.status}</p>
                  <p>Tipo: {currentService?.service_category}</p>
              </div>
          </div>
      )}

      {step === 1 && renderStep1_Client()}
      {step === 2 && renderStep2_Device()}
      {step === 2.5 && renderStep2_5_ServiceType()}
      {step === 3 && renderStep3_Checklist()}
      {step === 4 && renderStep4_Decision()}
      {step === 5 && renderStep5_Execution()}
      {step === 6 && renderStep6_Final()}
    </div>
  );
};

export default NewServiceWizard;
