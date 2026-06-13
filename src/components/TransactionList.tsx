import { useState } from 'react';
import { Transaction, BudgetFilters } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategoryById } from '../categories';
import { CategoryIcon } from './CategoryIcon';
import { AppTheme, THEME_CONFIGS } from '../theme';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  filters: BudgetFilters;
  onFiltersChange: (f: BudgetFilters) => void;
  theme: AppTheme;
}

export function TransactionList({ transactions, onEdit, onDelete, filters, onFiltersChange, theme }: TransactionListProps) {
  const cfg = THEME_CONFIGS[theme];
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Extract unique month-years YYYY-MM from available transactions
  const monthListSet = new Set<string>();
  transactions.forEach(t => {
    if (t.date) {
      monthListSet.add(t.date.substring(0, 7));
    }
  });
  // Sort months descending
  const availableMonths = Array.from(monthListSet).sort((a, b) => b.localeCompare(a));

  // Apply search/sorting/filtering
  const filtered = transactions.filter(t => {
    // 1. Term search
    if (filters.searchTerm) {
      const s = filters.searchTerm.toLowerCase();
      const descMatch = t.description.toLowerCase().includes(s);
      const categoryLabel = getCategoryById(t.category).name.toLowerCase();
      const noteMatch = t.notes && t.notes.toLowerCase().includes(s);
      if (!descMatch && !categoryLabel.includes(s) && !noteMatch) {
         return false;
      }
    }

    // 2. Type filter
    if (filters.type !== 'all' && t.type !== filters.type) {
      return false;
    }

    // 3. Category filter
    if (filters.category && t.category !== filters.category) {
      return false;
    }

    // 4. Month filter
    if (filters.month) {
      if (!t.date.startsWith(filters.month)) {
        return false;
      }
    }

    return true;
  });

  // Apply sorting
  const sorted = [...filtered].sort((a, b) => {
    if (filters.sortBy === 'date-desc') {
      return b.date.localeCompare(a.date);
    } else if (filters.sortBy === 'date-asc') {
      return a.date.localeCompare(b.date);
    } else if (filters.sortBy === 'amount-desc') {
      return b.amount - a.amount;
    } else if (filters.sortBy === 'amount-asc') {
      return a.amount - b.amount;
    }
    return 0;
  });

  // Pagination calculations
  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const paginatedTransactions = sorted.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleFilterUpdate = <K extends keyof BudgetFilters>(key: K, value: BudgetFilters[K]) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
    setCurrentPage(1); // Reset page on filter changes
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  const formatDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  // Human readable month format for selection
  const formatMonthLabel = (yearAndMonth: string) => {
    const [year, month] = yearAndMonth.split('-');
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const mIdx = parseInt(month, 10) - 1;
    return `${monthNames[mIdx]} de ${year}`;
  };

  const categoryAllActiveStyle = theme === 'branco'
    ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
    : theme === 'preto'
      ? 'bg-zinc-100 text-zinc-950 border-zinc-100 shadow-xs'
      : 'bg-yellow-400 text-emerald-950 border-yellow-400 font-extrabold shadow-sm';

  const categoryAllInactiveStyle = theme === 'branco'
    ? 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
    : theme === 'preto'
      ? 'bg-zinc-800 text-zinc-400 border-zinc-700/60 hover:bg-zinc-700'
      : 'bg-emerald-900/40 text-emerald-100/70 border-emerald-800/80 hover:bg-emerald-800/80';

  const getCategoryPillStyle = (catId: string, isActive: boolean, isExpense: boolean) => {
    if (isActive) {
      return isExpense 
        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
        : 'bg-emerald-600 text-white border-emerald-600 shadow-xs';
    }
    
    // Inactive styles depending on themes
    if (theme === 'branco') {
      return isExpense
        ? 'bg-rose-50/50 text-rose-800 border-rose-100 hover:bg-rose-50'
        : 'bg-emerald-50/50 text-emerald-800 border-emerald-100 hover:bg-emerald-50';
    } else if (theme === 'preto') {
      return isExpense
        ? 'bg-rose-950/25 text-rose-400 border-rose-900/40 hover:bg-rose-950/40'
        : 'bg-emerald-950/25 text-emerald-400 border-emerald-900/40 hover:bg-emerald-950/40';
    } else {
      // Copa
      return isExpense
        ? 'bg-rose-500/10 text-yellow-100 border-rose-500/20 hover:bg-rose-500/20'
        : 'bg-yellow-400/10 text-yellow-200 border-yellow-500/20 hover:bg-yellow-400/20';
    }
  };

  return (
    <div className={`border rounded-2xl p-5 ${cfg.card}`} id="transactions-container">
      {/* Search and Filters Header */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className={`text-base font-bold ${cfg.textHeading}`}>Lançamentos Registrados</h3>
          <span className={`text-xs font-semibold px-3 py-1 border rounded-full ${cfg.accentBadge}`}>
            Mostrando {sorted.length} de {transactions.length} transações
          </span>
        </div>

        {/* Filters Panel Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <span className={`absolute left-3 top-1/2 -translate-y-1/2 ${cfg.textMuted}`}>
              <CategoryIcon name="Search" size={14} />
            </span>
            <input
              type="text"
              placeholder="Buscar por descrição..."
              value={filters.searchTerm}
              onChange={(e) => handleFilterUpdate('searchTerm', e.target.value)}
              className={`w-full pl-8 pr-3 py-2 text-xs rounded-xl focus:outline-hidden transition-all border ${cfg.inputBg} ${cfg.inputBorder} ${cfg.inputText}`}
            />
          </div>

          {/* Month Selector */}
          <div>
            <select
              value={filters.month}
              onChange={(e) => handleFilterUpdate('month', e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-hidden border transition-all ${cfg.inputBg} ${cfg.inputBorder} ${cfg.inputText}`}
            >
              <option value="">📅 Todos os meses</option>
              {availableMonths.map(m => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={filters.type}
              onChange={(e) => handleFilterUpdate('type', e.target.value as any)}
              className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-hidden border transition-all ${cfg.inputBg} ${cfg.inputBorder} ${cfg.inputText}`}
            >
              <option value="all">💸 Todos os tipos</option>
              <option value="income">📈 Ganhos (Receita)</option>
              <option value="expense">📉 Gastos (Despesa)</option>
            </select>
          </div>

          {/* Sort selection */}
          <div>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterUpdate('sortBy', e.target.value as any)}
              className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-hidden border transition-all ${cfg.inputBg} ${cfg.inputBorder} ${cfg.inputText}`}
            >
              <option value="date-desc">🕒 Data (Mais recente)</option>
              <option value="date-asc">🕒 Data (Mais antiga)</option>
              <option value="amount-desc">💎 Maior Valor</option>
              <option value="amount-asc">💎 Menor Valor</option>
            </select>
          </div>
        </div>

        {/* Row of Category Pill Filter Selection */}
        <div className={`flex items-center gap-1.5 overflow-x-auto py-1 pr-1 border-t pt-3 ${cfg.divider}`}>
          <button
            onClick={() => handleFilterUpdate('category', '')}
            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all whitespace-nowrap border ${
              filters.category === ''
                ? categoryAllActiveStyle
                : categoryAllInactiveStyle
            }`}
          >
            Todas Categorias
          </button>
          
          {/* Dynamic List dependant on active Type filter */}
          {filters.type !== 'expense' && INCOME_CATEGORIES.map(cat => {
            const isActive = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleFilterUpdate('category', cat.id)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all whitespace-nowrap border flex items-center gap-1 ${getCategoryPillStyle(cat.id, isActive, false)}`}
              >
                <CategoryIcon name={cat.iconName} size={11} />
                {cat.name}
              </button>
            );
          })}

          {filters.type !== 'income' && EXPENSE_CATEGORIES.map(cat => {
            const isActive = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleFilterUpdate('category', cat.id)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all whitespace-nowrap border flex items-center gap-1 ${getCategoryPillStyle(cat.id, isActive, true)}`}
              >
                <CategoryIcon name={cat.iconName} size={11} />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Transactions List Render */}
      {sorted.length === 0 ? (
        <div className={`border border-dashed rounded-2xl py-12 text-center ${theme === 'branco' ? 'border-slate-200' : theme === 'preto' ? 'border-zinc-800' : 'border-emerald-800/50'}`} id="empty-state">
          <CategoryIcon name="FileText" size={32} className={`mx-auto mb-2 ${cfg.textMuted}`} />
          <p className={`text-xs font-semibold ${cfg.textMuted}`}>Nenhum lançamento corresponde aos filtros atuais.</p>
          <button 
            onClick={() => {
              onFiltersChange({
                searchTerm: '',
                type: 'all',
                category: '',
                month: '',
                sortBy: 'date-desc'
              });
              setCurrentPage(1);
            }} 
            className={`mt-3 text-xs font-extrabold hover:underline ${theme === 'copa' ? 'text-yellow-400' : 'text-indigo-600'}`}
          >
            Limpar filtros e buscas
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Tablet/Desktop Table view */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[10px] font-bold uppercase tracking-wider pb-3 ${cfg.tableHead}`}>
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Lançamento / Nota</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3 text-right">Valor</th>
                  <th className="py-2.5 px-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${theme === 'branco' ? 'divide-slate-50' : theme === 'preto' ? 'divide-zinc-850' : 'divide-emerald-850/50'}`}>
                {paginatedTransactions.map((t) => {
                  const catSpec = getCategoryById(t.category);
                  const isIncome = t.type === 'income';

                  return (
                    <tr key={t.id} className={`transition-colors group ${cfg.tableHover}`}>
                      <td className={`py-3 px-3 font-semibold whitespace-nowrap ${cfg.textMuted}`}>
                        {formatDate(t.date)}
                      </td>
                      <td className="py-3 px-3">
                        <div className={`font-bold ${cfg.textHeading}`}>{t.description}</div>
                        {t.notes && (
                          <div className={`text-[10px] italic max-w-xs truncate overflow-hidden mt-0.5 ${cfg.textMuted}`} title={t.notes}>
                            {t.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${catSpec.bgClass} ${catSpec.textClass}`}>
                          <CategoryIcon name={catSpec.iconName} size={11} />
                          {catSpec.name}
                        </span>
                      </td>
                      <td className={`py-3 px-3 text-right font-black whitespace-nowrap ${isIncome ? 'text-emerald-500' : cfg.textHeading}`}>
                        {isIncome ? `+ ${formatCurrency(t.amount)}` : `- ${formatCurrency(t.amount)}`}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-2 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEdit(t)}
                            className={`p-1 px-2.5 border rounded-lg text-[10px] font-black transition-all bg-transparent cursor-pointer ${
                              theme === 'branco'
                                ? 'border-slate-100 text-slate-500 hover:text-indigo-600 hover:border-indigo-100'
                                : theme === 'preto'
                                  ? 'border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800'
                                  : 'border-emerald-700 text-yellow-300 hover:text-yellow-200 hover:bg-emerald-800'
                            }`}
                            title="Editar lançamento"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => onDelete(t.id)}
                            className={`p-1 px-2.5 border rounded-lg text-[10px] font-black transition-all bg-transparent cursor-pointer ${
                              theme === 'branco'
                                ? 'border-slate-105 text-rose-500 hover:text-rose-750 hover:bg-rose-50/10'
                                : theme === 'preto'
                                  ? 'border-zinc-700 text-rose-455 hover:text-rose-300 hover:bg-zinc-850'
                                  : 'border-emerald-700 text-rose-400 hover:text-rose-300 hover:bg-emerald-800'
                            }`}
                            title="Excluir lançamento"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile responsive lists cards */}
          <div className="block sm:hidden space-y-3">
            {paginatedTransactions.map((t) => {
              const catSpec = getCategoryById(t.category);
              const isIncome = t.type === 'income';

              return (
                <div key={t.id} className={`p-3.5 border rounded-xl space-y-2 text-xs ${cfg.secondaryCardBg}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-semibold ${cfg.textMuted}`}>{formatDate(t.date)}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${catSpec.bgClass} ${catSpec.textClass}`}>
                      <CategoryIcon name={catSpec.iconName} size={9} />
                      {catSpec.name}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className={`font-bold ${cfg.textHeading}`}>{t.description}</div>
                      {t.notes && <div className={`text-[10px] italic mt-0.5 ${cfg.textMuted}`}>{t.notes}</div>}
                    </div>
                    <span className={`font-black shrink-0 ${isIncome ? 'text-emerald-500' : cfg.textHeading}`}>
                      {isIncome ? `+ ${formatCurrency(t.amount)}` : `- ${formatCurrency(t.amount)}`}
                    </span>
                  </div>
                  <div className={`flex items-center justify-end gap-1.5 pt-2 border-t ${cfg.divider}`}>
                    <button
                      onClick={() => onEdit(t)}
                      className={`px-2.5 py-1 text-[10px] font-bold border rounded-lg cursor-pointer ${
                        theme === 'branco'
                          ? 'text-slate-600 border-slate-200 bg-white hover:bg-slate-50'
                          : theme === 'preto'
                            ? 'text-zinc-300 border-zinc-700 bg-zinc-800 hover:bg-zinc-750'
                            : 'text-yellow-300 border-emerald-700 bg-emerald-800 hover:bg-emerald-750'
                      }`}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => onDelete(t.id)}
                      className={`px-2.5 py-1 text-[10px] font-semibold border rounded-lg cursor-pointer ${
                        theme === 'branco'
                          ? 'text-rose-600 border-rose-100 bg-rose-50/20 hover:bg-rose-50'
                          : theme === 'preto'
                            ? 'text-rose-400 border-zinc-700 bg-zinc-850 hover:bg-zinc-800'
                            : 'text-rose-400 border-emerald-700 bg-emerald-800 hover:bg-emerald-750'
                      }`}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Navigation */}
          {totalPages > 1 && (
            <div className={`flex items-center justify-between border-t pt-4 mt-6 ${cfg.divider}`}>
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentPage === 1 
                    ? `opacity-40 cursor-not-allowed ${cfg.btnSecondary}` 
                    : `${cfg.btnSecondary}`
                }`}
              >
                <CategoryIcon name="ChevronLeft" size={13} /> Anterior
              </button>
              
              <span className={`text-xs font-bold ${cfg.textMuted}`}>
                Página {currentPage} de {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentPage === totalPages 
                    ? `opacity-40 cursor-not-allowed ${cfg.btnSecondary}` 
                    : `${cfg.btnSecondary}`
                }`}
              >
                Próximo <CategoryIcon name="ChevronRight" size={13} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
