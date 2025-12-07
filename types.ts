
export enum ServiceStatus {
  OPEN = 'Aberta',
  IN_PROGRESS = 'Em Andamento',
  WAITING_PART = 'Aguardando Peça',
  COMPLETED = 'Concluído',
  CANCELED = 'Cancelado'
}

export enum ServicePriority {
  LOW = 'Baixa',
  NORMAL = 'Normal',
  HIGH = 'Alta',
  URGENT = 'Urgente'
}

export enum DeviceType {
  SMARTPHONE = 'Smartphone',
  TABLET = 'Tablet',
  NOTEBOOK = 'Notebook',
  PC = 'Computador/PC',
  SMARTWATCH = 'Smartwatch',
  PERIPHERAL = 'Periférico',
  CONSOLE = 'Console/Game',
  OTHER = 'Outro'
}

export enum ServiceCategory {
  SCREEN = 'Troca de Tela/Display',
  BATTERY = 'Troca de Bateria',
  CONNECTOR = 'Troca de Conector de Carga',
  BOARD_REPAIR = 'Reparo de Placa',
  SOFTWARE = 'Software/Formatação',
  CLEANING = 'Limpeza/Preventiva',
  KEYBOARD = 'Troca de Teclado',
  STORAGE = 'Troca de HD/SSD',
  DIAGNOSTIC = 'Diagnóstico Geral',
  OTHER = 'Outro'
}

export interface Client {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  observacoes: string;
}

export interface Device {
  id: string;
  client_id: string;
  type: DeviceType; // New field
  marca: string;
  modelo: string;
  cor: string;
  imei: string; // Used as Serial for non-phones too
  // New Technical Fields
  cpu?: string;
  ram?: string;
  storage?: string; // SSD/HDD size
  os?: string; // Windows, MacOS, Android
  password?: string; // Device password/pattern
  observacoes: string;
}

export interface ChecklistItem {
  id: string;
  service_id: string; 
  item: string;
  concluido: boolean;
  category: 'initial' | 'dry_test' | 'execution' | 'final';
}

export interface Photo {
  id: string;
  service_id: string;
  etapa: string;
  url_da_foto: string; 
  timestamp: number;
}

export interface RiskDetails {
  humidity: boolean;
  industrialGlue: boolean;
  warpedFrame: boolean;
  shortFlex: boolean;
  openedBefore: boolean;
}

export interface Service {
  id: string;
  device_id: string;
  client_id: string;
  data: string; 
  status: ServiceStatus;
  priority: ServicePriority; // New Field
  tipo_de_servico: string; // Legacy field, kept for compatibility
  service_category: ServiceCategory; // New field for modular logic
  custo_peca: number;
  valor_cobrado: number;
  lucro: number;
  risco: string; 
  notas_risco: string;
  risk_details?: RiskDetails;
  notas_gerais: string;
  checklist: ChecklistItem[];
  photos: Photo[];
}

export type WizardStep = 'client' | 'device' | 'service_type' | 'checklist_initial' | 'decision' | 'execution' | 'finalization';

// --- MODULAR CHECKLIST TEMPLATES ---

type ChecklistTemplate = {
  [key in ServiceCategory]: {
    initial: string[];
    dry_test: string[];
    execution: string[];
    final: string[];
  }
}

export const CHECKLIST_TEMPLATES: ChecklistTemplate = {
  [ServiceCategory.SCREEN]: {
    initial: ['Verificação Visual da Peça', 'Condição do Aro/Frame', 'Condição do Flex', 'Compatibilidade da Peça'],
    dry_test: ['Toque (Touch)', 'Brilho da Tela', 'Sensor de Proximidade', 'Câmera Frontal', 'Bateria e Carga'],
    execution: ['Tela Removida', 'Placa Exposta (Limpeza)', 'Aro Preparado', 'Colagem Realizada'],
    final: ['Toque 100%', 'Sensor Proximidade', 'Câmera Frontal', 'Acabamento Estético']
  },
  [ServiceCategory.BATTERY]: {
    initial: ['Verificação da Bateria Nova', 'Inchada/Estufada (Atual)', 'Consumo em Standby', 'Estado do Conector'],
    dry_test: ['Carga Inicial', 'Ciclos (se aplicável)', 'Temperatura em Carga', 'Encaixe no Housing'],
    execution: ['Bateria Antiga Removida', 'Limpeza do Compartimento', 'Adesivo de Fixação Aplicado', 'Bateria Nova Conectada'],
    final: ['Carregamento 100%', 'Teste de Descarga Rápida', 'Temperatura Estável', 'Fixação Interna']
  },
  [ServiceCategory.CONNECTOR]: {
    initial: ['Verificação do Conector Novo', 'Microfone Integrado (Visual)', 'Trilhas da Placa', 'Oxidação Visível'],
    dry_test: ['Reconhecimento Cabo', 'Carregamento Rápido', 'Microfone (se integrado)', 'Sinal de Antena'],
    execution: ['Placa/Sub-placa Removida', 'Solda/Encaixe Realizado', 'Limpeza de Resíduos', 'Reconexão de Antenas'],
    final: ['Conexão Firme', 'Carga em Amperagem Correta', 'Microfone Funcionando', 'Sinal de Rede']
  },
  [ServiceCategory.BOARD_REPAIR]: {
    initial: ['Análise Visual (Microscópio)', 'Busca por Curtos (Multímetro)', 'Identificação do PMIC/IC', 'Verificação de Umidade'],
    dry_test: ['Consumo na Fonte de Bancada', 'Boot Completo', 'Temperatura da Placa', 'Funções Básicas'],
    execution: ['Componente Removido', 'Reballing/Troca', 'Limpeza Ultrassônica', 'Blindagens Recolocadas'],
    final: ['Dispositivo Liga', 'Estabilidade do Sistema', 'Sem Aquecimento Excessivo', 'Teste de Stress']
  },
  [ServiceCategory.SOFTWARE]: {
    initial: ['Backup Solicitado?', 'Estado do Armazenamento', 'Bateria com Carga Min 50%', 'Conta Google/iCloud'],
    dry_test: ['Reconhecimento USB', 'Drivers Instalados', 'Versão do OS Compatível', 'Download da ROM'],
    execution: ['Modo Download/DFU', 'Processo de Flash', 'Instalação de Drivers', 'Configuração Inicial'],
    final: ['Sistema Iniciado', 'Rede/Wifi Conectando', 'Câmeras Funcionando', 'Sem Bloqueios de Conta']
  },
  [ServiceCategory.CLEANING]: {
    initial: ['Teste de Funções Antes', 'Estado dos Parafusos', 'Acúmulo de Sujeira Externa', 'Grades de Áudio'],
    dry_test: ['Som (Antes)', 'Carregamento (Antes)', 'Teclas Físicas (Antes)', 'Microfone (Antes)'],
    execution: ['Desmontagem Completa', 'Limpeza Química', 'Troca de Pasta Térmica', 'Remoção de Poeira'],
    final: ['Som Limpo', 'Temperatura Reduzida', 'Aparência Visual', 'Todas Funções OK']
  },
  [ServiceCategory.KEYBOARD]: {
    initial: ['Teste de Todas as Teclas', 'Estado do Topcase', 'Retroiluminação', 'Touchpad Funcionando'],
    dry_test: ['Encaixe Teclado Novo', 'Flat Cable Compatível', 'Layout (ABNT/US)', 'Sensibilidade'],
    execution: ['Placa Mãe Removida', 'Rebites/Parafusos Removidos', 'Teclado Novo Fixado', 'Remontagem'],
    final: ['Todas Teclas Respondem', 'Retroiluminação OK', 'Sem Teclas Presas', 'Acabamento']
  },
  [ServiceCategory.STORAGE]: {
    initial: ['Backup de Dados?', 'Saúde do Disco Antigo', 'Compatibilidade (SATA/NVMe)', 'Estado do Slot'],
    dry_test: ['Reconhecimento na BIOS', 'Velocidade de Leitura', 'Formatação', 'Instalação OS'],
    execution: ['Abertura do Chassi', 'Troca Física', 'Limpeza do Slot', 'Fixação'],
    final: ['Boot Rápido', 'Capacidade Correta', 'Arquivos (se backup)', 'Drivers Instalados']
  },
  [ServiceCategory.DIAGNOSTIC]: {
    initial: ['Relato do Cliente', 'Análise Externa', 'Tentativa de Ligar', 'Consumo de Corrente'],
    dry_test: ['Teste de Periféricos', 'Teste de Carga', 'Teste de Tela', 'Teste de Software'],
    execution: ['Abertura para Análise', 'Medição de Tensões', 'Inspeção Visual Interna', 'Fechamento'],
    final: ['Laudo Técnico Gerado', 'Orçamento Criado', 'Fotos do Defeito', 'Dispositivo Fechado']
  },
  [ServiceCategory.OTHER]: {
    initial: ['Inspeção Geral', 'Relato do Problema', 'Condição Física', 'Acessórios'],
    dry_test: ['Teste da Função Principal', 'Teste Secundário', 'Alimentação', 'Conectividade'],
    execution: ['Desmontagem', 'Reparo Específico', 'Limpeza', 'Remontagem'],
    final: ['Problema Resolvido', 'Acabamento', 'Limpeza Final', 'Teste de Uso']
  }
};
