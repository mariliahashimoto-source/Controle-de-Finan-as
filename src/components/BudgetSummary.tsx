import { motion } from 'motion/react';
import { CategoryIcon } from './CategoryIcon';
import { AppTheme, THEME_CONFIGS } from '../theme';

interface BudgetSummaryProps {
  totalIncome: number;
  totalExpenses: number;
  theme: AppTheme;
}

export function BudgetSummary({ totalIncome, totalExpenses, theme }: BudgetSummaryProps) {
  const cfg = THEME_CONFIGS[theme];
  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;
  
  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  // Theme-specific helper badge styling
  const badgeClasses = {
    income: {
      branco: 'bg-emerald-50 text-emerald-600',
      preto: 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30',
      copa: 'bg-yellow-400/10 text-yellow-300 border border-yellow-400/20'
    },
    expense: {
      branco: 'bg-rose-50 text-rose-600',
      preto: 'bg-rose-950/40 text-rose-400 border border-rose-900/30',
      copa: 'bg-rose-500/10 text-yellow-100 border border-rose-500/20'
    },
    balancePositive: {
      branco: 'bg-sky-50 text-sky-600',
      preto: 'bg-sky-950/40 text-sky-400 border border-sky-900/30',
      copa: 'bg-yellow-400/10 text-yellow-300 border border-yellow-400/20'
    },
    balanceNegative: {
      branco: 'bg-amber-50 text-amber-600',
      preto: 'bg-amber-950/40 text-amber-400 border border-amber-900/30',
      copa: 'bg-red-500/20 text-red-200 border border-red-500/30'
    },
    savingsActive: {
      branco: 'bg-indigo-50 text-indigo-600',
      preto: 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/30',
      copa: 'bg-yellow-400/10 text-yellow-300 border border-yellow-400/20'
    },
    savingsMuted: {
      branco: 'bg-slate-100 text-slate-600',
      preto: 'bg-zinc-800 text-zinc-400',
      copa: 'bg-emerald-800 text-emerald-300'
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* 1. Total Income Card */}
      <motion.div 
        id="card-income"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className={`rounded-2xl p-5 flex flex-col justify-between border ${cfg.card}`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.textMuted}`}>Total de Ganhos</span>
          <div className={`p-2 rounded-lg ${badgeClasses.income[theme]}`}>
            <CategoryIcon name="TrendingUp" size={20} />
          </div>
        </div>
        <div>
          <h3 className={`text-2xl font-black tracking-tight ${cfg.textHeading}`}>
            {formatCurrency(totalIncome)}
          </h3>
          <p className="text-xs font-semibold mt-1 flex items-center gap-1 text-emerald-500">
            <span>Ativo no orçamento familiar</span>
          </p>
        </div>
      </motion.div>

      {/* 2. Total Expenses Card */}
      <motion.div 
        id="card-expenses"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.05 }}
        className={`rounded-2xl p-5 flex flex-col justify-between border ${cfg.card}`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.textMuted}`}>Total de Gastos</span>
          <div className={`p-2 rounded-lg ${badgeClasses.expense[theme]}`}>
            <CategoryIcon name="TrendingDown" size={20} />
          </div>
        </div>
        <div>
          <h3 className={`text-2xl font-black tracking-tight ${cfg.textHeading}`}>
            {formatCurrency(totalExpenses)}
          </h3>
          <p className="text-xs font-semibold mt-1 flex items-center gap-1 text-rose-500">
            <span>Comprometido este mês</span>
          </p>
        </div>
      </motion.div>

      {/* 3. Net Balance Card */}
      <motion.div 
        id="card-balance"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
        className={`rounded-2xl p-5 flex flex-col justify-between border ${cfg.card}`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.textMuted}`}>Saldo Geral</span>
          <div className={`p-2 rounded-lg ${netBalance >= 0 ? badgeClasses.balancePositive[theme] : badgeClasses.balanceNegative[theme]}`}>
            <CategoryIcon name="Wallet" size={20} />
          </div>
        </div>
        <div>
          <h3 className={`text-2xl font-black tracking-tight ${netBalance >= 0 ? cfg.textHeading : 'text-rose-500'}`}>
            {formatCurrency(netBalance)}
          </h3>
          <p className={`text-xs font-bold mt-1 ${netBalance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {netBalance >= 0 ? 'Orçamento no azul 👍🏼' : 'Alerta: saldo negativo ⚠️'}
          </p>
        </div>
      </motion.div>

      {/* 4. Savings Rate Card */}
      <motion.div 
        id="card-savings"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.15 }}
        className={`rounded-2xl p-5 flex flex-col justify-between border ${cfg.card}`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.textMuted}`}>Taxa de Poupança</span>
          <div className={`p-2 rounded-lg ${savingsRate > 20 ? badgeClasses.savingsActive[theme] : badgeClasses.savingsMuted[theme]}`}>
            <CategoryIcon name="Target" size={20} />
          </div>
        </div>
        <div>
          <h3 className={`text-2xl font-black tracking-tight ${cfg.textHeading}`}>
            {savingsRate.toFixed(1)}%
          </h3>
          <div className={`w-full h-1.5 rounded-full mt-2 overflow-hidden ${theme === 'branco' ? 'bg-slate-100' : theme === 'preto' ? 'bg-zinc-800' : 'bg-emerald-800'}`}>
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                savingsRate >= 30 ? 'bg-emerald-500' : savingsRate >= 10 ? 'bg-indigo-500' : 'bg-yellow-400'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
