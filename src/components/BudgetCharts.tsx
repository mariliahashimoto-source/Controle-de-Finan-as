import { useState } from 'react';
import { Transaction } from '../types';
import { getCategoryById } from '../categories';
import { CategoryIcon } from './CategoryIcon';
import { AppTheme, THEME_CONFIGS } from '../theme';

interface BudgetChartsProps {
  transactions: Transaction[];
  theme: AppTheme;
}

export function BudgetCharts({ transactions, theme }: BudgetChartsProps) {
  const cfg = THEME_CONFIGS[theme];
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Filter transactions for Expenses
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  // Group expenses by category
  const categoryTotals: Record<string, number> = {};
  expenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  // Convert to array and sort by amount descending
  const categoryData = Object.entries(categoryTotals).map(([catId, amount]) => {
    const spec = getCategoryById(catId);
    return {
      id: catId,
      amount,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
      spec
    };
  }).sort((a, b) => b.amount - a.amount);

  // SVG Donut Calculations
  let currentAngle = 0;
  const radius = 55;
  const circumference = 2 * Math.PI * radius;

  const donutSlices = categoryData.map((data, i) => {
    const angleRange = (data.percentage / 100) * 360;
    const strokeDasharray = `${(data.percentage / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((currentAngle / 360) * circumference);
    currentAngle += angleRange;

    // Color mapper from tailwind classes
    const colorMap: Record<string, string> = {
      'amber': '#f59e0b',
      'blue': '#3b82f6',
      'sky': '#0ea5e9',
      'rose': '#f43f5e',
      'indigo': '#6366f1',
      'purple': '#a855f7',
      'yellow': '#eab308',
      'emerald': '#10b981',
      'teal': '#14b8a6',
      'green': '#22c55e',
      'lime': '#84cc16',
      'slate': '#64748b'
    };
    
    let strokeColor = colorMap[data.spec.color] || '#64748b';
    // Enhance readability on Brazilian background
    if (theme === 'copa' && data.spec.color === 'emerald') {
      strokeColor = '#a3e635'; // nice lime color highlights
    }

    return {
      ...data,
      strokeDasharray,
      strokeDashoffset,
      strokeColor,
      index: i
    };
  });

  // Calculate Monthly Income vs Expense comparison bar
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const maxBarValue = Math.max(totalIncome, totalExpense);
  const incomeBarWidth = maxBarValue > 0 ? (totalIncome / maxBarValue) * 100 : 0;
  const expenseBarWidth = maxBarValue > 0 ? (totalExpense / maxBarValue) * 100 : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  // SVG Backing Circle properties
  const donutBackingStroke = {
    branco: '#f1f5f9',
    preto: '#27272a',
    copa: '#064e3b'
  }[theme];

  const legendHoverBg = {
    branco: 'bg-slate-50 border-slate-100',
    preto: 'bg-zinc-800 border-zinc-700/60',
    copa: 'bg-emerald-800/80 border-yellow-500/20'
  }[theme];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* 1. Comparison & Category Breakdown Card */}
      <div className={`rounded-2xl border p-5 ${cfg.card}`} id="chart-breakdown">
        <h3 className={`text-base font-bold mb-4 flex items-center gap-2 ${cfg.textHeading}`}>
          <span>Distribuição de Gastos</span>
          <span className={`text-xs font-normal ${cfg.textMuted}`}>({categoryData.length} categorias)</span>
        </h3>

        {totalExpense === 0 ? (
          <div className={`flex flex-col items-center justify-center py-12 ${cfg.textMuted}`}>
            <CategoryIcon name="AlertTriangle" size={32} className="mb-2 opacity-55" />
            <p className="text-sm">Sem gastos registrados neste período.</p>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* SVG Donut */}
            <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                {/* Backing circle */}
                <circle 
                  cx="70" 
                  cy="70" 
                  r={radius} 
                  fill="transparent" 
                  stroke={donutBackingStroke} 
                  strokeWidth="12" 
                />
                {/* Slices */}
                {donutSlices.map(slice => (
                  <circle
                    key={slice.id}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="transparent"
                    stroke={slice.strokeColor}
                    strokeWidth={hoveredCategory === slice.id ? '16' : '12'}
                    strokeDasharray={slice.strokeDasharray}
                    strokeDashoffset={slice.strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredCategory(slice.id)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  />
                ))}
              </svg>
              {/* Inner Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
                <span className={`text-[10px] uppercase font-bold tracking-wider ${cfg.textMuted}`}>Total Pago</span>
                <span className={`text-sm font-black transition-all ${cfg.textHeading}`}>
                  {hoveredCategory 
                    ? formatCurrency(categoryTotals[hoveredCategory] || 0)
                    : formatCurrency(totalExpense)
                  }
                </span>
                <span className={`text-[10px] font-semibold truncate max-w-[120px] ${theme === 'copa' ? 'text-yellow-400' : 'text-indigo-500'}`}>
                  {hoveredCategory && (
                    <span className="transition-all duration-150">
                      {getCategoryById(hoveredCategory).name}
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Custom Interactive Legend */}
            <div className="flex-1 w-full space-y-2 max-h-56 overflow-y-auto pr-1">
              {donutSlices.map(slice => (
                <div 
                  key={slice.id}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                    hoveredCategory === slice.id 
                      ? `${legendHoverBg} scale-[1.02] shadow-xs` 
                      : 'border-transparent'
                  }`}
                  onMouseEnter={() => setHoveredCategory(slice.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span 
                      className="w-3.5 h-3.5 rounded-full shrink-0 flex items-center justify-center" 
                      style={{ backgroundColor: slice.strokeColor }}
                    />
                    <CategoryIcon name={slice.spec.iconName} size={15} className={cfg.textMuted} />
                    <span className={`text-xs font-bold truncate max-w-[110px] ${cfg.textHeading}`}>
                      {slice.spec.name}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-xs font-black block ${cfg.textHeading}`}>
                      {formatCurrency(slice.amount)}
                    </span>
                    <span className={`text-[10px] block font-bold ${cfg.textMuted}`}>
                      {slice.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Balance health comparing Incomes vs Expenses */}
      <div className={`rounded-2xl border p-5 flex flex-col justify-between ${cfg.card}`} id="chart-comparison">
        <div>
          <h3 className={`text-base font-bold mb-1 ${cfg.textHeading}`}>Comparativo de Orçamento</h3>
          <p className={`text-xs ${cfg.textMuted} mb-5`}>Visualize a proporção entre o que entra e o que sai da sua conta.</p>
        </div>

        <div className="space-y-5 flex-1 flex flex-col justify-center">
          {/* Income Bar */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="flex items-center gap-1.5 text-emerald-500 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Ganhos Totais
              </span>
              <span className={`font-black ${cfg.textHeading}`}>{formatCurrency(totalIncome)}</span>
            </div>
            <div className={`w-full h-5 rounded-lg overflow-hidden border ${cfg.inputBg} ${cfg.inputBorder}`}>
              <div 
                className={`h-full rounded-lg transition-all duration-700 ${theme === 'copa' ? 'bg-gradient-to-r from-yellow-500 to-yellow-300' : 'bg-gradient-to-r from-emerald-400 to-emerald-500'}`} 
                style={{ width: `${incomeBarWidth}%` }}
              />
            </div>
          </div>

          {/* Expenses Bar */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="flex items-center gap-1.5 text-rose-500 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Gastos Totais
              </span>
              <span className={`font-black ${cfg.textHeading}`}>{formatCurrency(totalExpense)}</span>
            </div>
            <div className={`w-full h-5 rounded-lg overflow-hidden border ${cfg.inputBg} ${cfg.inputBorder}`}>
              <div 
                className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-lg transition-all duration-700" 
                style={{ width: `${expenseBarWidth}%` }}
              />
            </div>
          </div>
        </div>

        {/* Informative Tip */}
        <div className={`mt-4 p-3.5 border rounded-xl flex items-start gap-2.5 ${cfg.secondaryCardBg}`}>
          <CategoryIcon name="FileText" size={18} className={`mt-0.5 shrink-0 ${theme === 'copa' ? 'text-yellow-400' : 'text-indigo-500'}`} />
          <div>
            <h4 className={`text-xs font-bold ${cfg.textHeading}`}>Conselho Financeiro</h4>
            <p className={`text-[11px] mt-0.5 leading-relaxed ${cfg.textBody}`}>
              {totalIncome === 0 
                ? 'Comece adicionando seus ganhos mensais para planejar sua saúde orçamentária.'
                : totalExpense > totalIncome * 0.8
                  ? 'Seus gastos estão ultrapassando 80% dos ganhos. Considere otimizar seus custos fixos e limitar saídas supérfluas.'
                  : 'Sua proporção está saudável! Tente destinar ao menos 10% a 20% do saldo restante para investimentos ou fundos de emergência.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
