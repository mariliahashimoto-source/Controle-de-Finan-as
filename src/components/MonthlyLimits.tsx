import { useState } from 'react';
import { BudgetGoal, Transaction } from '../types';
import { EXPENSE_CATEGORIES } from '../categories';
import { CategoryIcon } from './CategoryIcon';
import { AppTheme, THEME_CONFIGS } from '../theme';

interface MonthlyLimitsProps {
  goals: BudgetGoal[];
  transactions: Transaction[];
  onUpdateGoal: (category: string, limit: number) => void;
  theme: AppTheme;
}

export function MonthlyLimits({ goals, transactions, onUpdateGoal, theme }: MonthlyLimitsProps) {
  const cfg = THEME_CONFIGS[theme];
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [tempLimit, setTempLimit] = useState<string>('');

  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  // Group transactions
  const expenses = transactions.filter(t => t.type === 'expense');

  const startEditing = (category: string, currentLimit: number) => {
    setEditingCategory(category);
    setTempLimit(currentLimit.toString());
  };

  const saveGoal = (category: string) => {
    const num = parseFloat(tempLimit);
    if (!isNaN(num) && num >= 0) {
      onUpdateGoal(category, num);
    }
    setEditingCategory(null);
  };

  return (
    <div className={`border rounded-2xl p-5 mb-6 ${cfg.card}`} id="limits-container">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-5">
        <div>
          <h3 className={`text-base font-bold ${cfg.textHeading}`}>Limites de Gastos por Categoria</h3>
          <p className={`text-xs ${cfg.textMuted}`}>Defina limites mensais para cada categoria e evite surpresas.</p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border ${cfg.accentBadge}`}>
          <CategoryIcon name="Target" size={13} /> Metas Ativas
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXPENSE_CATEGORIES.map(category => {
          const goal = goals.find(g => g.category === category.id) || { category: category.id, limit: 0 };
          const spent = expenses
            .filter(t => t.category === category.id)
            .reduce((sum, t) => sum + t.amount, 0);

          const percent = goal.limit > 0 ? (spent / goal.limit) * 100 : 0;
          const isOverTheme = percent > 100;
          const isNearTheme = percent >= 85 && percent <= 100;

          const cardBgClass = isOverTheme
            ? 'bg-rose-500/10 border-rose-500/20'
            : isNearTheme
              ? 'bg-amber-500/10 border-amber-500/20'
              : `${cfg.secondaryCardBg}`;

          const progressTrackBg = theme === 'branco'
            ? 'bg-slate-100'
            : theme === 'preto'
              ? 'bg-zinc-800'
              : 'bg-emerald-950/80';

          return (
            <div 
              key={category.id} 
              className={`p-4 rounded-xl border transition-all ${cardBgClass} ${theme === 'branco' ? 'border-slate-100' : theme === 'preto' ? 'border-zinc-850' : 'border-emerald-800/20'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${category.bgClass} ${category.textClass}`}>
                    <CategoryIcon name={category.iconName} size={15} />
                  </div>
                  <span className={`text-xs font-bold ${cfg.textHeading}`}>{category.name}</span>
                </div>

                {editingCategory === category.id ? (
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs ${cfg.textMuted}`}>R$</span>
                    <input 
                      type="number"
                      step="50"
                      value={tempLimit}
                      onChange={(e) => setTempLimit(e.target.value)}
                      className={`w-20 px-1.5 py-0.5 text-xs font-bold border rounded-md focus:outline-hidden ${cfg.inputBg} ${cfg.inputBorder} ${cfg.inputText}`}
                      autoFocus
                    />
                    <button 
                      onClick={() => saveGoal(category.id)}
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold cursor-pointer ${theme === 'copa' ? 'bg-yellow-400 text-emerald-950 hover:bg-yellow-300' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
                    >
                      Salvar
                    </button>
                    <button 
                      onClick={() => setEditingCategory(null)}
                      className={`text-xs font-bold cursor-pointer hover:underline ${cfg.textMuted}`}
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => startEditing(category.id, goal.limit)}
                    className={`text-xs font-bold transition-all hover:scale-105 flex items-center gap-1 cursor-pointer ${theme === 'copa' ? 'text-yellow-400 hover:text-yellow-300' : 'text-slate-400 hover:text-indigo-600'}`}
                  >
                    <span>{goal.limit > 0 ? formatCurrency(goal.limit) : 'Limitar'}</span>
                    <CategoryIcon name="Edit" size={10} />
                  </button>
                )}
              </div>

              {/* Progress Bar & Legend */}
              <div className="mt-3">
                <div className={`flex items-center justify-between text-[10px] mb-1 font-semibold ${cfg.textMuted}`}>
                  <span>Pago: {formatCurrency(spent)}</span>
                  <span>{goal.limit > 0 ? `${percent.toFixed(0)}%` : 'Sem limite definido'}</span>
                </div>

                {goal.limit > 0 && (
                  <div className={`w-full h-2 rounded-full overflow-hidden ${progressTrackBg}`}>
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOverTheme 
                          ? 'bg-rose-500' 
                          : isNearTheme 
                            ? 'bg-amber-400' 
                            : theme === 'copa'
                              ? 'bg-yellow-400'
                              : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Alert Message */}
              {goal.limit > 0 && isOverTheme && (
                <p className="text-[10px] text-rose-500 font-extrabold mt-2 flex items-center gap-1">
                  <CategoryIcon name="AlertTriangle" size={10} /> Limite estourado por {formatCurrency(spent - goal.limit)}!
                </p>
              )}
              {goal.limit > 0 && isNearTheme && (
                <p className="text-[10px] text-amber-500 font-extrabold mt-2 flex items-center gap-1">
                  <CategoryIcon name="AlertTriangle" size={10} /> Próximo do limite máximo definido!
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
