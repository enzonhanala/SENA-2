import React from 'react';
import { NewMovementModal } from './components/NewMovementModal';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { BakeryProvider, useBakery } from './context/BakeryContext';
import { AssistenteView } from './views/AssistenteView';
import { CalculadoraView } from './views/CalculadoraView';
import { ContaView } from './views/ContaView';
import { EquipaView } from './views/EquipaView';
import { FluxoCaixaView } from './views/FluxoCaixaView';
import { FuncionariosView } from './views/FuncionariosView';
import { RelatoriosView } from './views/RelatoriosView';
import { VisaoGeralView } from './views/VisaoGeralView';

const DashboardShell: React.FC = () => {
  const { activeSection } = useBakery();

  const renderView = () => {
    switch (activeSection) {
      case 'visao-geral':
        return <VisaoGeralView />;
      case 'calculadora':
        return <CalculadoraView />;
      case 'fluxo':
        return <FluxoCaixaView />;
      case 'funcionarios':
        return <FuncionariosView />;
      case 'assistente':
        return <AssistenteView />;
      case 'equipa':
        return <EquipaView />;
      case 'relatorios':
        return <RelatoriosView />;
      case 'conta':
        return <ContaView />;
      default:
        return <VisaoGeralView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-light-surface via-light-surface-container-low to-light-surface-container">
      <Sidebar />
      <main className="flex-1 p-gutter-md sm:p-gutter-xl lg:p-page-margin max-w-7xl mx-auto w-full min-w-0">
        {renderView()}
      </main>
      <NewMovementModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <BakeryProvider>
      <DashboardShell />
    </BakeryProvider>
  );
}
