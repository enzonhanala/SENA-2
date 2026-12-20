export type NavSection =
  | 'visao-geral'
  | 'calculadora'
  | 'fluxo'
  | 'funcionarios'
  | 'assistente'
  | 'equipa'
  | 'relatorios'
  | 'conta';

export type MovementType = 'entrada' | 'saida';

export type MovementCategory =
  | 'Venda balcão'
  | 'Encomenda'
  | 'Entrega'
  | 'Matéria-prima'
  | 'Energia / Água'
  | 'Salários'
  | 'Manutenção'
  | 'Outros';

export type PaymentMethod =
  | 'Caixa 01'
  | 'Caixa 02'
  | 'M-Pesa'
  | 'e-Mola'
  | 'Transferência'
  | 'POS / Cartão';

export interface Movement {
  id: string;
  type: MovementType;
  title: string;
  amount: number;
  category: MovementCategory;
  method: PaymentMethod;
  dateLabel: string; // e.g., "Hoje", "Ontem", or ISO date "2026-12-18"
  time: string; // e.g., "08:42"
  isoDate: string; // YYYY-MM-DD
  periodBucket: 'hoje' | 'semana' | 'mes';
  notes?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: 'kg' | 'g' | 'L' | 'ml' | 'un' | 'saco';
  unitCost: number;
}

export interface BakeryProduct {
  id: string;
  name: string;
  category: 'Pães' | 'Pastelaria' | 'Bolos' | 'Salgados' | 'Bebidas';
  batchYield: number;
  unitLabel: string;
  ingredients: Ingredient[];
  overheadCost: number; // energy, gas, packaging, labor per batch
  targetMargin: number; // percentage 0-90
  unitPrice: number;
  unitCost: number;
  monthlyUnitsSold: number;
  monthlyProfit: number;
  isTopProduct?: boolean;
}

export type StaffShift = 'Manhã' | 'Tarde' | 'Noite';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  shift: StaffShift;
  phone: string;
  monthlySalary: number;
  active: boolean;
  startDate: string;
}

export type TeamRole = 'Proprietário' | 'Gerente' | 'Caixa' | 'Contabilista';

export interface TeamPermissions {
  visaoGeral: boolean;
  calculadora: boolean;
  fluxo: boolean;
  funcionarios: boolean;
  relatorios: boolean;
  equipa: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: 'Ativo' | 'Convite pendente';
  lastAccess: string;
  permissions: TeamPermissions;
}

export interface ActivityLogItem {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  category: 'Produção' | 'Caixa' | 'Stock';
}

export interface AccountSettings {
  ownerName: string;
  businessName: string;
  businessType: string;
  location: string;
  phone: string;
  email: string;
  dailyTarget: number;
  lowCashAlert: number;
  currencySymbol: string;
}

export interface MonthlyChartPoint {
  month: string;
  shortLabel: string;
  entradas: number; // in MT
  saidas: number; // in MT
}

export interface DailyVolumePoint {
  day: string;
  salesCount: number;
  revenue: number;
}

export interface HourlyTrafficPoint {
  hour: string;
  sales: number;
  highlight?: boolean;
}

export interface BakeryState {
  movements: Movement[];
  products: BakeryProduct[];
  staff: StaffMember[];
  team: TeamMember[];
  activityLog: ActivityLogItem[];
  checklist: ChecklistItem[];
  settings: AccountSettings;
  bannerDismissed: boolean;
  lastSyncedAt: string;
}
