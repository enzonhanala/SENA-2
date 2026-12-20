import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BASELINE_KPI, INITIAL_STATE } from '../data/seedData';
import {
  AccountSettings,
  ActivityLogItem,
  BakeryProduct,
  BakeryState,
  Movement,
  NavSection,
  StaffMember,
  TeamMember,
  TeamPermissions,
} from '../types/erp';
import { formatMT, getCurrentTimeString, getTodayISODate } from '../utils/format';

const STORAGE_KEY = 'sena_padaria_erp_v1';

interface DerivedKPIs {
  hoje: {
    balance: number;
    entradas: number;
    saidas: number;
    vendasCount: number;
    saidasCount: number;
    vsPct: number;
  };
  semana: {
    balance: number;
    entradas: number;
    saidas: number;
    vendasCount: number;
    saidasCount: number;
    vsPct: number;
  };
  allTimeBalance: number;
  monthRevenue: number;
  monthMovementsCount: number;
  monthGrowthPct: number;
  activeStaffCount: number;
  activeStaffShift: string;
  topProduct: BakeryProduct | undefined;
  totalPayroll: number;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface BakeryContextValue {
  state: BakeryState;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  kpis: DerivedKPIs;
  isMovementModalOpen: boolean;
  movementModalDefaultType: 'entrada' | 'saida';
  openMovementModal: (defaultType?: 'entrada' | 'saida') => void;
  closeMovementModal: () => void;
  addMovement: (mov: Omit<Movement, 'id' | 'dateLabel' | 'time' | 'isoDate' | 'periodBucket'> & Partial<Pick<Movement, 'dateLabel' | 'time' | 'isoDate' | 'periodBucket'>>) => void;
  deleteMovement: (id: string) => void;
  saveProduct: (product: BakeryProduct) => void;
  deleteProduct: (id: string) => void;
  addStaff: (member: Omit<StaffMember, 'id'>) => void;
  updateStaff: (member: StaffMember) => void;
  toggleStaffActive: (id: string) => void;
  deleteStaff: (id: string) => void;
  addTeamMember: (member: Omit<TeamMember, 'id' | 'lastAccess' | 'status'>) => void;
  toggleTeamPermission: (memberId: string, permission: keyof TeamPermissions) => void;
  deleteTeamMember: (id: string) => void;
  toggleChecklistItem: (id: string) => void;
  addChecklistItem: (text: string, category: 'Produção' | 'Caixa' | 'Stock') => void;
  deleteChecklistItem: (id: string) => void;
  updateSettings: (settings: Partial<AccountSettings>) => void;
  dismissBanner: () => void;
  resetAllData: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const BakeryContext = createContext<BakeryContextValue | null>(null);

const BASE_MOVEMENT_IDS = new Set(INITIAL_STATE.movements.map((m) => m.id));

function loadInitialState(): BakeryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<BakeryState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings ?? {}),
      },
      movements: Array.isArray(parsed.movements) ? parsed.movements : INITIAL_STATE.movements,
      products: Array.isArray(parsed.products) ? parsed.products : INITIAL_STATE.products,
      staff: Array.isArray(parsed.staff) ? parsed.staff : INITIAL_STATE.staff,
      team: Array.isArray(parsed.team) ? parsed.team : INITIAL_STATE.team,
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : INITIAL_STATE.activityLog,
      checklist: Array.isArray(parsed.checklist) ? parsed.checklist : INITIAL_STATE.checklist,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export const BakeryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<BakeryState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<NavSection>('visao-geral');
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [movementModalDefaultType, setMovementModalDefaultType] = useState<'entrada' | 'saida'>('entrada');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const showToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const appendLog = useCallback((prev: BakeryState, action: string): ActivityLogItem[] => {
    const item: ActivityLogItem = {
      id: `act-${Date.now()}`,
      actor: prev.settings.ownerName,
      action,
      timestamp: `Hoje · ${getCurrentTimeString()}`,
    };
    return [item, ...prev.activityLog].slice(0, 20);
  }, []);

  const openMovementModal = useCallback((defaultType: 'entrada' | 'saida' = 'entrada') => {
    setMovementModalDefaultType(defaultType);
    setIsMovementModalOpen(true);
  }, []);

  const closeMovementModal = useCallback(() => {
    setIsMovementModalOpen(false);
  }, []);

  const addMovement: BakeryContextValue['addMovement'] = useCallback(
    (mov) => {
      const newMov: Movement = {
        id: `mov-user-${Date.now()}`,
        type: mov.type,
        title: mov.title.trim(),
        amount: Math.max(0, Number(mov.amount) || 0),
        category: mov.category,
        method: mov.method,
        dateLabel: mov.dateLabel ?? 'Hoje',
        time: mov.time ?? getCurrentTimeString(),
        isoDate: mov.isoDate ?? getTodayISODate(),
        periodBucket: mov.periodBucket ?? 'hoje',
        notes: mov.notes?.trim(),
      };

      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        movements: [newMov, ...prev.movements],
        activityLog: appendLog(
          prev,
          `Registou ${newMov.type === 'entrada' ? 'entrada' : 'saída'} "${newMov.title}" (${formatMT(newMov.amount, { symbol: prev.settings.currencySymbol })})`
        ),
      }));

      showToast(
        newMov.type === 'entrada'
          ? `Entrada de ${formatMT(newMov.amount)} registada`
          : `Saída de ${formatMT(newMov.amount)} registada`,
        'success'
      );
    },
    [appendLog, showToast]
  );

  const deleteMovement = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.movements.find((m) => m.id === id);
        return {
          ...prev,
          lastSyncedAt: new Date().toISOString(),
          movements: prev.movements.filter((m) => m.id !== id),
          activityLog: target
            ? appendLog(prev, `Removeu movimento "${target.title}"`)
            : prev.activityLog,
        };
      });
      showToast('Movimento removido', 'info');
    },
    [appendLog, showToast]
  );

  const saveProduct = useCallback(
    (product: BakeryProduct) => {
      setState((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        const products = exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products];
        return {
          ...prev,
          lastSyncedAt: new Date().toISOString(),
          products,
          activityLog: appendLog(
            prev,
            exists
              ? `Atualizou preço de "${product.name}" (${formatMT(product.unitPrice)})`
              : `Adicionou produto "${product.name}" (${formatMT(product.unitPrice)})`
          ),
        };
      });
      showToast('Produto guardado no catálogo', 'success');
    },
    [appendLog, showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        products: prev.products.filter((p) => p.id !== id),
      }));
      showToast('Produto removido do catálogo', 'info');
    },
    [showToast]
  );

  const addStaff = useCallback(
    (member: Omit<StaffMember, 'id'>) => {
      const created: StaffMember = { ...member, id: `st-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        staff: [created, ...prev.staff],
        activityLog: appendLog(prev, `Adicionou funcionário "${created.name}" (${created.role})`),
      }));
      showToast(`${created.name} adicionado à equipa`, 'success');
    },
    [appendLog, showToast]
  );

  const updateStaff = useCallback(
    (member: StaffMember) => {
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        staff: prev.staff.map((s) => (s.id === member.id ? member : s)),
      }));
      showToast('Dados do funcionário atualizados', 'success');
    },
    [showToast]
  );

  const toggleStaffActive = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      lastSyncedAt: new Date().toISOString(),
      staff: prev.staff.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }));
  }, []);

  const deleteStaff = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        staff: prev.staff.filter((s) => s.id !== id),
      }));
      showToast('Funcionário removido', 'info');
    },
    [showToast]
  );

  const addTeamMember = useCallback(
    (member: Omit<TeamMember, 'id' | 'lastAccess' | 'status'>) => {
      const created: TeamMember = {
        ...member,
        id: `tm-${Date.now()}`,
        status: 'Convite pendente',
        lastAccess: '—',
      };
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        team: [...prev.team, created],
        activityLog: appendLog(prev, `Convidou ${created.name} (${created.role})`),
      }));
      showToast(`Convite enviado para ${created.email}`, 'success');
    },
    [appendLog, showToast]
  );

  const toggleTeamPermission = useCallback(
    (memberId: string, permission: keyof TeamPermissions) => {
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        team: prev.team.map((m) =>
          m.id === memberId
            ? { ...m, permissions: { ...m.permissions, [permission]: !m.permissions[permission] } }
            : m
        ),
      }));
    },
    []
  );

  const deleteTeamMember = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        team: prev.team.filter((m) => m.id !== id),
      }));
      showToast('Acesso revogado', 'info');
    },
    [showToast]
  );

  const toggleChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    }));
  }, []);

  const addChecklistItem = useCallback(
    (text: string, category: 'Produção' | 'Caixa' | 'Stock') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        checklist: [
          { id: `chk-${Date.now()}`, text: trimmed, done: false, category },
          ...prev.checklist,
        ],
      }));
    },
    []
  );

  const deleteChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((i) => i.id !== id),
    }));
  }, []);

  const updateSettings = useCallback(
    (settings: Partial<AccountSettings>) => {
      setState((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
        settings: { ...prev.settings, ...settings },
        activityLog: appendLog(prev, 'Atualizou definições da conta'),
      }));
      showToast('Definições guardadas com sucesso', 'success');
    },
    [appendLog, showToast]
  );

  const dismissBanner = useCallback(() => {
    setState((prev) => ({ ...prev, bannerDismissed: true }));
  }, []);

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...INITIAL_STATE, lastSyncedAt: new Date().toISOString() });
    showToast('Dados de demonstração restaurados', 'info');
  }, [showToast]);

  const kpis = useMemo<DerivedKPIs>(() => {
    // Calculate delta from initial seeded movements so baseline matches exact Stitch design
    const baseMovements = INITIAL_STATE.movements;
    const currentById = new Set(state.movements.map((m) => m.id));

    let addedEntradas = 0;
    let addedSaidas = 0;
    let addedVendasCount = 0;
    let addedSaidasCount = 0;

    state.movements.forEach((m) => {
      if (!BASE_MOVEMENT_IDS.has(m.id)) {
        if (m.type === 'entrada') {
          addedEntradas += m.amount;
          addedVendasCount += 1;
        } else {
          addedSaidas += m.amount;
          addedSaidasCount += 1;
        }
      }
    });

    baseMovements.forEach((m) => {
      if (!currentById.has(m.id)) {
        if (m.type === 'entrada') {
          addedEntradas -= m.amount;
          addedVendasCount -= 1;
        } else {
          addedSaidas -= m.amount;
          addedSaidasCount -= 1;
        }
      }
    });

    const hojeEntradas = Math.max(0, BASELINE_KPI.hoje.entradas + addedEntradas);
    const hojeSaidas = Math.max(0, BASELINE_KPI.hoje.saidas + addedSaidas);
    const hojeBalance = hojeEntradas - hojeSaidas;

    const semEntradas = Math.max(0, BASELINE_KPI.semana.entradas + addedEntradas);
    const semSaidas = Math.max(0, BASELINE_KPI.semana.saidas + addedSaidas);
    const semBalance = semEntradas - semSaidas;

    const netDelta = addedEntradas - addedSaidas;
    const totalCountDelta = addedVendasCount + addedSaidasCount;

    const activeStaff = state.staff.filter((s) => s.active);
    const morningCount = activeStaff.filter((s) => s.shift === 'Manhã').length;
    const afternoonCount = activeStaff.filter((s) => s.shift === 'Tarde').length;
    const activeStaffShift =
      morningCount >= afternoonCount ? 'Turno manhã' : 'Turno tarde';

    const topProduct =
      [...state.products].sort((a, b) => b.monthlyUnitsSold - a.monthlyUnitsSold)[0] ??
      state.products[0];

    const totalPayroll = activeStaff.reduce((acc, s) => acc + s.monthlySalary, 0);

    return {
      hoje: {
        balance: hojeBalance,
        entradas: hojeEntradas,
        saidas: hojeSaidas,
        vendasCount: Math.max(0, BASELINE_KPI.hoje.vendasCount + addedVendasCount),
        saidasCount: Math.max(0, BASELINE_KPI.hoje.saidasCount + addedSaidasCount),
        vsPct: BASELINE_KPI.hoje.vsOntemPct,
      },
      semana: {
        balance: semBalance,
        entradas: semEntradas,
        saidas: semSaidas,
        vendasCount: Math.max(0, BASELINE_KPI.semana.vendasCount + addedVendasCount),
        saidasCount: Math.max(0, BASELINE_KPI.semana.saidasCount + addedSaidasCount),
        vsPct: BASELINE_KPI.semana.vsAnteriorPct,
      },
      allTimeBalance: BASELINE_KPI.allTimeBalance + netDelta,
      monthRevenue: Math.max(0, BASELINE_KPI.monthRevenue + addedEntradas),
      monthMovementsCount: Math.max(0, BASELINE_KPI.monthMovementsCount + totalCountDelta),
      monthGrowthPct: BASELINE_KPI.monthGrowthPct,
      activeStaffCount: activeStaff.length,
      activeStaffShift,
      topProduct,
      totalPayroll,
    };
  }, [state.movements, state.products, state.staff]);

  const value = useMemo<BakeryContextValue>(
    () => ({
      state,
      activeSection,
      setActiveSection,
      kpis,
      isMovementModalOpen,
      movementModalDefaultType,
      openMovementModal,
      closeMovementModal,
      addMovement,
      deleteMovement,
      saveProduct,
      deleteProduct,
      addStaff,
      updateStaff,
      toggleStaffActive,
      deleteStaff,
      addTeamMember,
      toggleTeamPermission,
      deleteTeamMember,
      toggleChecklistItem,
      addChecklistItem,
      deleteChecklistItem,
      updateSettings,
      dismissBanner,
      resetAllData,
      toasts,
      showToast,
    }),
    [
      state,
      activeSection,
      kpis,
      isMovementModalOpen,
      movementModalDefaultType,
      openMovementModal,
      closeMovementModal,
      addMovement,
      deleteMovement,
      saveProduct,
      deleteProduct,
      addStaff,
      updateStaff,
      toggleStaffActive,
      deleteStaff,
      addTeamMember,
      toggleTeamPermission,
      deleteTeamMember,
      toggleChecklistItem,
      addChecklistItem,
      deleteChecklistItem,
      updateSettings,
      dismissBanner,
      resetAllData,
      toasts,
      showToast,
    ]
  );

  return <BakeryContext.Provider value={value}>{children}</BakeryContext.Provider>;
};

export function useBakery(): BakeryContextValue {
  const ctx = useContext(BakeryContext);
  if (!ctx) throw new Error('useBakery must be used inside BakeryProvider');
  return ctx;
}
