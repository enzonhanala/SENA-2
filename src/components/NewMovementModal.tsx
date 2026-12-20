import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { MovementCategory, MovementType, PaymentMethod } from '../types/erp';

const ENTRADA_CATEGORIES: MovementCategory[] = ['Venda balcão', 'Encomenda', 'Entrega', 'Outros'];
const SAIDA_CATEGORIES: MovementCategory[] = [
  'Matéria-prima',
  'Energia / Água',
  'Salários',
  'Manutenção',
  'Outros',
];
const PAYMENT_METHODS: PaymentMethod[] = [
  'Caixa 01',
  'Caixa 02',
  'M-Pesa',
  'e-Mola',
  'Transferência',
  'POS / Cartão',
];

export const NewMovementModal: React.FC = () => {
  const {
    isMovementModalOpen,
    movementModalDefaultType,
    closeMovementModal,
    addMovement,
  } = useBakery();

  const [type, setType] = useState<MovementType>(movementModalDefaultType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<MovementCategory>('Venda balcão');
  const [method, setMethod] = useState<PaymentMethod>('Caixa 01');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isMovementModalOpen) {
      setType(movementModalDefaultType);
      setCategory(movementModalDefaultType === 'entrada' ? 'Venda balcão' : 'Matéria-prima');
      setTitle('');
      setAmount('');
      setNotes('');
      setError('');
    }
  }, [isMovementModalOpen, movementModalDefaultType]);

  useEffect(() => {
    if (!isMovementModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMovementModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMovementModalOpen, closeMovementModal]);

  if (!isMovementModalOpen) return null;

  const categories = type === 'entrada' ? ENTRADA_CATEGORIES : SAIDA_CATEGORIES;

  const handleTypeChange = (next: MovementType) => {
    setType(next);
    setCategory(next === 'entrada' ? 'Venda balcão' : 'Matéria-prima');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount.replace(',', '.'));
    if (!title.trim()) {
      setError('Indica uma descrição para o movimento.');
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Insere um valor válido superior a zero.');
      return;
    }
    addMovement({
      type,
      title,
      amount: numeric,
      category,
      method,
      notes,
    });
    closeMovementModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/45 backdrop-blur-[2px]"
      onClick={closeMovementModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="novo-movimento-title"
    >
      <div
        className="w-full max-w-lg rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-light-secondary">
              FLUXO DE CAIXA
            </span>
            <h2
              id="novo-movimento-title"
              className="font-headline font-bold text-[22px] text-light-on-surface"
            >
              Novo movimento
            </h2>
          </div>
          <button
            type="button"
            onClick={closeMovementModal}
            aria-label="Fechar janela"
            className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Type Switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            <button
              type="button"
              onClick={() => handleTypeChange('entrada')}
              className={`inline-flex items-center justify-center gap-2 py-2 px-4 rounded-full font-label text-[13px] font-semibold transition-colors ${
                type === 'entrada'
                  ? 'bg-brand-emerald text-white shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Entrada (Venda)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('saida')}
              className={`inline-flex items-center justify-center gap-2 py-2 px-4 rounded-full font-label text-[13px] font-semibold transition-colors ${
                type === 'saida'
                  ? 'bg-light-error text-white shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Saída (Despesa)
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="mov-title" className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Descrição
            </label>
            <input
              id="mov-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder={
                type === 'entrada'
                  ? 'Ex.: Venda balcão — Pão Francês & Pastelaria'
                  : 'Ex.: Compra fermento e açúcar'
              }
              className="w-full rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="mov-amount" className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Valor (MT)
              </label>
              <input
                id="mov-amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="0,00"
                className="w-full rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-[14px] text-light-on-surface tabular-nums focus:border-light-secondary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mov-category" className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Categoria
              </label>
              <select
                id="mov-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as MovementCategory)}
                className="w-full rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="mov-method" className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Origem / Método
              </label>
              <select
                id="mov-method"
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mov-notes" className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Observação (opcional)
              </label>
              <input
                id="mov-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Fornecedor, cliente, etc."
                className="w-full rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-secondary focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-[13px] text-light-error bg-light-error-container/50 rounded-[10px] px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeMovementModal}
              className="px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface-variant font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-secondary text-light-on-secondary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors shadow-sm"
            >
              Guardar movimento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
