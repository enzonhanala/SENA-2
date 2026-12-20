import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Search,
  RotateCcw,
  ShoppingBag,
  Edit3,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { BakeryProduct, Ingredient } from '../types/erp';
import { formatMT } from '../utils/format';

const CATEGORIES: BakeryProduct['category'][] = [
  'Pães',
  'Pastelaria',
  'Bolos',
  'Salgados',
  'Bebidas',
];

const UNITS: Ingredient['unit'][] = ['kg', 'g', 'L', 'ml', 'un', 'saco'];

function createEmptyIngredient(): Ingredient {
  return {
    id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    quantity: 1,
    unit: 'kg',
    unitCost: 0,
  };
}

export const CalculadoraView: React.FC = () => {
  const { state, saveProduct, deleteProduct, addMovement, showToast } = useBakery();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('Pão Francês (Lote 50 un.)');
  const [category, setCategory] = useState<BakeryProduct['category']>('Pães');
  const [batchYield, setBatchYield] = useState(50);
  const [unitLabel, setUnitLabel] = useState('un.');
  const [overheadCost, setOverheadCost] = useState(45);
  const [targetMargin, setTargetMargin] = useState(48);
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    state.products[0]?.ingredients ?? [
      { id: 'ing-1', name: 'Farinha de trigo', quantity: 2.5, unit: 'kg', unitCost: 37 },
      { id: 'ing-2', name: 'Fermento seco', quantity: 40, unit: 'g', unitCost: 0.45 },
    ]
  );

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'Todas' | BakeryProduct['category']>('Todas');

  const calc = useMemo(() => {
    const ingredientsCost = ingredients.reduce(
      (acc, i) => acc + (Number(i.quantity) || 0) * (Number(i.unitCost) || 0),
      0
    );
    const totalBatchCost = ingredientsCost + (Number(overheadCost) || 0);
    const safeYield = Math.max(1, Number(batchYield) || 1);
    const unitCost = totalBatchCost / safeYield;
    const safeMargin = Math.min(89, Math.max(5, Number(targetMargin) || 5));
    const suggestedUnitPrice = unitCost / (1 - safeMargin / 100);
    const unitProfit = suggestedUnitPrice - unitCost;
    const batchRevenue = suggestedUnitPrice * safeYield;
    const batchProfit = batchRevenue - totalBatchCost;
    const breakEvenUnits = Math.ceil(totalBatchCost / Math.max(suggestedUnitPrice, 0.01));

    return {
      ingredientsCost,
      totalBatchCost,
      unitCost,
      suggestedUnitPrice,
      unitProfit,
      batchRevenue,
      batchProfit,
      breakEvenUnits,
    };
  }, [ingredients, overheadCost, batchYield, targetMargin]);

  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      const matchesCat = catFilter === 'Todas' || p.category === catFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [state.products, catFilter, search]);

  const handleLoadProduct = (p: BakeryProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setBatchYield(p.batchYield);
    setUnitLabel(p.unitLabel);
    setOverheadCost(p.overheadCost);
    setTargetMargin(p.targetMargin);
    setIngredients(p.ingredients.map((i) => ({ ...i })));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewRecipe = () => {
    setEditingId(null);
    setName('');
    setCategory('Pães');
    setBatchYield(20);
    setUnitLabel('un.');
    setOverheadCost(40);
    setTargetMargin(45);
    setIngredients([createEmptyIngredient()]);
  };

  const handleIngredientChange = <K extends keyof Ingredient>(
    id: string,
    field: K,
    value: Ingredient[K]
  ) => {
    setIngredients((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Dá um nome ao produto antes de guardar.', 'error');
      return;
    }
    const existing = state.products.find((p) => p.id === editingId);
    const product: BakeryProduct = {
      id: editingId ?? `prod-${Date.now()}`,
      name: name.trim(),
      category,
      batchYield: Math.max(1, Number(batchYield) || 1),
      unitLabel: unitLabel.trim() || 'un.',
      ingredients: ingredients.filter((i) => i.name.trim()),
      overheadCost: Math.max(0, Number(overheadCost) || 0),
      targetMargin,
      unitCost: Number(calc.unitCost.toFixed(2)),
      unitPrice: Number(calc.suggestedUnitPrice.toFixed(2)),
      monthlyUnitsSold: existing?.monthlyUnitsSold ?? 0,
      monthlyProfit: existing?.monthlyProfit ?? Math.round(calc.batchProfit * 10),
    };
    saveProduct(product);
    setEditingId(product.id);
  };

  const handleQuickSale = (p: BakeryProduct) => {
    const qty = Math.min(10, Math.max(1, p.batchYield >= 10 ? 10 : 1));
    const amount = Number((p.unitPrice * qty).toFixed(2));
    addMovement({
      type: 'entrada',
      title: `Venda rápida — ${p.name} (${qty} ${p.unitLabel})`,
      amount,
      category: 'Venda balcão',
      method: 'Caixa 01',
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
            PRECIFICAÇÃO E RECEITAS
          </span>
          <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
            Calculadora de preço
          </h1>
        </div>

        <button
          type="button"
          onClick={handleNewRecipe}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low font-label text-[13px] font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Nova receita
        </button>
      </header>

      {/* Main Calculator Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch">
        {/* Form Left */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-8 p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Nome do produto
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Pão de Queijo (Lote 30 un.)"
                className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BakeryProduct['category'])}
                className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Rendimento
                </label>
                <input
                  type="number"
                  min={1}
                  value={batchYield}
                  onChange={(e) => setBatchYield(Math.max(1, Number(e.target.value) || 1))}
                  className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-[14px] tabular-nums focus:border-light-secondary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Unidade
                </label>
                <input
                  type="text"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  placeholder="un."
                  className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Ingredients List */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
                Ingredientes da fornada
              </h2>
              <button
                type="button"
                onClick={() => setIngredients((prev) => [...prev, createEmptyIngredient()])}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-light-secondary hover:text-light-primary transition-colors"
              >
                <Plus className="w-4 h-4" />
                Adicionar ingrediente
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {ingredients.map((ing) => (
                <div
                  key={ing.id}
                  className="grid grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(ing.id, 'name', e.target.value)}
                    placeholder="Ingrediente"
                    className="col-span-12 sm:col-span-5 rounded-[10px] border border-light-outline-variant bg-light-surface px-3 py-2 text-[13.5px] focus:border-light-secondary focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={ing.quantity}
                    onChange={(e) =>
                      handleIngredientChange(ing.id, 'quantity', Number(e.target.value) || 0)
                    }
                    aria-label="Quantidade"
                    className="col-span-4 sm:col-span-2 rounded-[10px] border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-[13px] tabular-nums focus:border-light-secondary focus:outline-none"
                  />
                  <select
                    value={ing.unit}
                    onChange={(e) =>
                      handleIngredientChange(ing.id, 'unit', e.target.value as Ingredient['unit'])
                    }
                    aria-label="Unidade"
                    className="col-span-3 sm:col-span-2 rounded-[10px] border border-light-outline-variant bg-light-surface px-2 py-2 text-[13px] focus:border-light-secondary focus:outline-none"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={ing.unitCost}
                    onChange={(e) =>
                      handleIngredientChange(ing.id, 'unitCost', Number(e.target.value) || 0)
                    }
                    aria-label="Custo unitário em MT"
                    placeholder="MT/un"
                    className="col-span-4 sm:col-span-2 rounded-[10px] border border-light-outline-variant bg-light-surface px-2.5 py-2 font-mono text-[13px] tabular-nums focus:border-light-secondary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setIngredients((prev) =>
                        prev.length > 1 ? prev.filter((item) => item.id !== ing.id) : prev
                      )
                    }
                    aria-label="Remover ingrediente"
                    className="col-span-1 flex items-center justify-center p-2 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Overhead + Margin Slider */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Custos fixos do lote (Energia, gás, embalagem — MT)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={overheadCost}
                onChange={(e) => setOverheadCost(Math.max(0, Number(e.target.value) || 0))}
                className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-[14px] tabular-nums focus:border-light-secondary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="margin-slider"
                  className="font-label text-[12px] font-semibold text-light-on-surface-variant"
                >
                  Margem de lucro desejada
                </label>
                <span className="font-mono text-[13px] font-semibold text-light-secondary tabular-nums">
                  {targetMargin}%
                </span>
              </div>
              <input
                id="margin-slider"
                type="range"
                min={10}
                max={80}
                value={targetMargin}
                onChange={(e) => setTargetMargin(Number(e.target.value))}
                className="w-full accent-[#0052D3] mt-1.5"
              />
              <div className="flex justify-between text-[11px] text-light-on-surface-variant tabular-nums">
                <span>10%</span>
                <span>45%</span>
                <span>80%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary text-light-on-secondary hover:bg-light-primary-container font-label text-[13px] font-semibold shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              {editingId ? 'Atualizar produto' : 'Guardar no catálogo'}
            </button>
          </div>
        </form>

        {/* Live Result Panel Right */}
        <aside className="xl:col-span-4 rounded-[20px] bg-gradient-to-br from-brand-navy via-light-primary-container to-brand-navy-deep text-light-on-primary-container p-gutter-xl shadow-md flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-inverse-primary">
              PREÇO SUGERIDO POR {unitLabel.toUpperCase() || 'UN.'}
            </span>
            <p className="font-display font-bold text-[36px] leading-[42px] text-brand-emerald-bright tabular-nums">
              {formatMT(calc.suggestedUnitPrice)}
            </p>
            <p className="font-body text-[13px] text-light-inverse-on-surface tabular-nums">
              Margem líquida de {targetMargin}% · Lucro de {formatMT(calc.unitProfit)} / {unitLabel}
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-light-secondary-container/60 pt-4 text-[13.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-inverse-primary">Ingredientes</span>
              <span className="font-mono tabular-nums">{formatMT(calc.ingredientsCost)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-inverse-primary">Energia / embalagem</span>
              <span className="font-mono tabular-nums">{formatMT(overheadCost)}</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-secondary-container/40">
              <span className="text-light-inverse-on-surface font-medium">Custo total do lote</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatMT(calc.totalBatchCost)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-inverse-primary">Custo unitário</span>
              <span className="font-mono tabular-nums">{formatMT(calc.unitCost)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-inverse-primary">Receita do lote</span>
              <span className="font-mono tabular-nums">{formatMT(calc.batchRevenue)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-inverse-on-surface font-medium">Lucro do lote</span>
              <span className="font-mono font-semibold text-brand-emerald-bright tabular-nums">
                + {formatMT(calc.batchProfit)}
              </span>
            </div>
          </div>

          <div className="rounded-[14px] bg-light-primary/70 border border-light-secondary-container/50 p-3.5 text-[12.5px] text-light-inverse-on-surface">
            Ponto de equilíbrio: basta vender{' '}
            <strong className="text-white tabular-nums">{calc.breakEvenUnits} {unitLabel}</strong>{' '}
            para cobrir todos os custos desta fornada.
          </div>
        </aside>
      </section>

      {/* Catalog Table */}
      <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-md">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              CATÁLOGO DE PRODUTOS
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-primary-container font-label text-[12px] font-semibold tabular-nums">
              {filteredProducts.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar produto..."
                className="pl-9 pr-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface text-[13px] focus:border-light-secondary focus:outline-none w-52"
              />
            </div>

            <div className="inline-flex flex-wrap p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
              {(['Todas', ...CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-3 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    catFilter === cat
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-light-outline-variant text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
                <th className="py-2.5 pr-4">Produto</th>
                <th className="py-2.5 px-3">Categoria</th>
                <th className="py-2.5 px-3 text-right">Custo un.</th>
                <th className="py-2.5 px-3 text-right">Preço venda</th>
                <th className="py-2.5 px-3 text-right">Margem</th>
                <th className="py-2.5 pl-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-[14px]">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                  <td className="py-3 pr-4 font-title font-semibold text-light-on-surface">
                    {p.name}
                  </td>
                  <td className="py-3 px-3 text-[13px] text-light-on-surface-variant">
                    {p.category}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                    {formatMT(p.unitCost)}
                  </td>
                  <td className="py-3 px-3 text-right font-headline font-bold text-[14px] text-light-primary tabular-nums">
                    {formatMT(p.unitPrice)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[13px] font-medium text-brand-emerald tabular-nums">
                    {p.targetMargin}%
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQuickSale(p)}
                        title="Registar venda rápida"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-secondary hover:bg-light-secondary hover:text-white text-[12px] font-semibold transition-colors whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Vender
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadProduct(p)}
                        aria-label={`Editar ${p.name}`}
                        className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        aria-label={`Remover ${p.name}`}
                        className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[13px] text-light-on-surface-variant">
                    Nenhum produto corresponde à pesquisa.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
};
