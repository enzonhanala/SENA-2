import React, { useState } from 'react';
import {
  LayoutDashboard,
  Calculator,
  LineChart,
  IdCard,
  MessageSquare,
  Users,
  BarChart3,
  User,
  Menu,
  X,
  ChevronsUpDown,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { SENA_LOGO_URL } from '../data/seedData';
import { NavSection } from '../types/erp';
import { getInitials } from '../utils/format';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'visao-geral', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'calculadora', label: 'Calculadora de preço', icon: Calculator },
  { id: 'fluxo', label: 'Fluxo de caixa', icon: LineChart },
  { id: 'funcionarios', label: 'Funcionários', icon: IdCard },
  { id: 'assistente', label: 'Assistente', icon: MessageSquare },
  { id: 'equipa', label: 'Equipa', icon: Users },
  { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
  { id: 'conta', label: 'Conta', icon: User },
];

export const Sidebar: React.FC = () => {
  const { activeSection, setActiveSection, state } = useBakery();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleSelect = (id: NavSection) => {
    setActiveSection(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between p-gutter-lg gap-gutter-xl lg:min-h-screen lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto z-30">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Mark */}
        <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs">
          <button
            type="button"
            onClick={() => handleSelect('visao-geral')}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary rounded-lg"
          >
            {!logoError ? (
              <img
                src={SENA_LOGO_URL}
                alt="Logotipo SENA"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-10 h-10 rounded-[12px] object-contain shrink-0 shadow-sm bg-light-primary-container"
              />
            ) : (
              <div className="w-10 h-10 rounded-[12px] bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline font-bold text-lg shrink-0 shadow-sm">
                S
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-headline font-bold text-[18px] leading-none text-light-primary tracking-[-0.1px]">
                SENA
              </span>
              <span className="font-label font-semibold text-[11px] uppercase text-light-on-surface-variant tracking-[0.08em] mt-0.5">
                {state.settings.businessType.toUpperCase()}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Navegação principal"
          className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-1`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-gutter-sm px-4 py-2.5 rounded-full text-left transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary ${
                  isActive
                    ? 'bg-light-primary-container text-light-on-primary-container shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px] shrink-0"
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
                <span className="font-label text-[13px] font-semibold tracking-[0.1px] truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar User Card */}
      <button
        type="button"
        onClick={() => handleSelect('conta')}
        className="hidden lg:flex items-center justify-between gap-gutter-sm p-3 rounded-[16px] bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors text-left"
      >
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label font-semibold text-[13px] shrink-0">
            {getInitials(state.settings.ownerName)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-title font-semibold text-[14px] text-light-on-surface leading-tight truncate">
              {state.settings.ownerName}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant truncate">
              {state.settings.businessType}
            </span>
          </div>
        </div>
        <ChevronsUpDown className="w-4 h-4 text-light-on-surface-variant shrink-0" />
      </button>
    </aside>
  );
};
