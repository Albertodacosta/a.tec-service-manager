
import { Client, Device, Service, Photo, ServiceStatus, DeviceType, ServiceCategory, CHECKLIST_TEMPLATES, ServicePriority } from '../types';

const STORAGE_KEYS = {
  CLIENTS: 'atec_clients',
  DEVICES: 'atec_devices',
  SERVICES: 'atec_services',
};

export const ANONYMOUS_CLIENT_ID = '000-anonymous';

// Utilities
const generateId = () => Math.random().toString(36).substr(2, 9);
const getStore = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};
const setStore = (key: string, data: any[]) => localStorage.setItem(key, JSON.stringify(data));

// Client Methods
export const getClients = (): Client[] => getStore<Client>(STORAGE_KEYS.CLIENTS);

export const addClient = (client: Omit<Client, 'id'>): Client => {
  const clients = getClients();
  const newClient = { ...client, id: generateId() };
  clients.push(newClient);
  setStore(STORAGE_KEYS.CLIENTS, clients);
  return newClient;
};

export const getOrAddAnonymousClient = (): Client => {
  const clients = getClients();
  let anon = clients.find(c => c.id === ANONYMOUS_CLIENT_ID);
  if (!anon) {
    anon = {
      id: ANONYMOUS_CLIENT_ID,
      nome: 'Balcão / Sem Cliente',
      telefone: '',
      email: '',
      observacoes: 'Aparelhos sem cliente vinculado. Prioridade Baixa.'
    };
    clients.push(anon);
    setStore(STORAGE_KEYS.CLIENTS, clients);
  }
  return anon;
};

export const updateClient = (updatedClient: Client): void => {
  const clients = getClients();
  const index = clients.findIndex(c => c.id === updatedClient.id);
  if (index !== -1) {
    clients[index] = updatedClient;
    setStore(STORAGE_KEYS.CLIENTS, clients);
  }
};

export const deleteClient = (id: string): void => {
  const clients = getClients().filter(c => c.id !== id);
  setStore(STORAGE_KEYS.CLIENTS, clients);
};

// Device Methods
export const getDevices = (clientId?: string): Device[] => {
  const devices = getStore<Device>(STORAGE_KEYS.DEVICES);
  if (clientId) return devices.filter(d => d.client_id === clientId);
  return devices;
};

export const addDevice = (device: Omit<Device, 'id'>): Device => {
  const devices = getDevices();
  const newDevice = { ...device, id: generateId() };
  devices.push(newDevice);
  setStore(STORAGE_KEYS.DEVICES, devices);
  return newDevice;
};

export const updateDevice = (updatedDevice: Device): void => {
  const devices = getDevices();
  const index = devices.findIndex(d => d.id === updatedDevice.id);
  if (index !== -1) {
    devices[index] = updatedDevice;
    setStore(STORAGE_KEYS.DEVICES, devices);
  }
};

export const deleteDevice = (id: string): void => {
  const devices = getDevices().filter(d => d.id !== id);
  setStore(STORAGE_KEYS.DEVICES, devices);
};

// Service Methods
export const getServices = (): Service[] => getStore<Service>(STORAGE_KEYS.SERVICES);
export const getServiceById = (id: string): Service | undefined => getServices().find(s => s.id === id);

export const saveService = (service: Service): void => {
  const services = getServices();
  const index = services.findIndex(s => s.id === service.id);
  if (index >= 0) {
    services[index] = service;
  } else {
    services.push(service);
  }
  setStore(STORAGE_KEYS.SERVICES, services);
};

export const createNewService = (clientId: string, deviceId: string, category: ServiceCategory = ServiceCategory.SCREEN): Service => {
  const serviceId = generateId();
  
  // Logic for default priority
  // If client is Anonymous (Orphan device), Low Priority. Otherwise Normal.
  const priority = clientId === ANONYMOUS_CLIENT_ID ? ServicePriority.LOW : ServicePriority.NORMAL;

  // Generate checklist based on template
  const template = CHECKLIST_TEMPLATES[category];
  const checklist = [
    ...template.initial.map(item => ({ id: Math.random().toString(), service_id: serviceId, item, concluido: false, category: 'initial' as const })),
    ...template.dry_test.map(item => ({ id: Math.random().toString(), service_id: serviceId, item, concluido: false, category: 'dry_test' as const })),
    ...template.execution.map(item => ({ id: Math.random().toString(), service_id: serviceId, item, concluido: false, category: 'execution' as const })),
    ...template.final.map(item => ({ id: Math.random().toString(), service_id: serviceId, item, concluido: false, category: 'final' as const })),
  ];

  return {
    id: serviceId,
    client_id: clientId,
    device_id: deviceId,
    data: new Date().toISOString(),
    status: ServiceStatus.OPEN,
    priority: priority,
    tipo_de_servico: category, // For display compatibility
    service_category: category,
    custo_peca: 0,
    valor_cobrado: 0,
    lucro: 0,
    risco: 'Baixo',
    notas_risco: '',
    risk_details: {
      humidity: false,
      industrialGlue: false,
      warpedFrame: false,
      shortFlex: false,
      openedBefore: false
    },
    notas_gerais: '',
    checklist: checklist,
    photos: []
  };
};

// Initialize some dummy data if empty
export const initDB = () => {
  if (getClients().length === 0) {
    addClient({ nome: 'João Silva', telefone: '11999999999', email: 'joao@test.com', observacoes: 'Cliente fiel' });
  }
};
