import React, { useState, useEffect } from 'react';
import { Transaction, BudgetGoal, BudgetFilters } from './types';
import { INITIAL_TRANSACTIONS, INITIAL_BUDGET_GOALS } from './mockData';
import { BudgetSummary } from './components/BudgetSummary';
import { BudgetCharts } from './components/BudgetCharts';
import { GeminiAnalytics } from './components/GeminiAnalytics';
import { MonthlyLimits } from './components/MonthlyLimits';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { CategoryIcon } from './components/CategoryIcon';
import { AppTheme, THEME_CONFIGS } from './theme';

export default function App() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    const stored = localStorage.getItem('budget_theme');
    return (stored as AppTheme) || 'branco';
  });

  const cfg = THEME_CONFIGS[theme];

  const handleThemeChange = (newTheme: AppTheme) => {
    setTheme(newTheme);
    localStorage.setItem('budget_theme', newTheme);
  };

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<BudgetGoal[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isBackupSectionOpen, setIsBackupSectionOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters State
  const [filters, setFilters] = useState<BudgetFilters>({
    searchTerm: '',
    type: 'all',
    category: '',
    month: '2026-06', // Default to current mock data month YYYY-MM
    sortBy: 'date-desc'
  });

  // Load from local storage on mount
  useEffect(() => {
    const storedTrans = localStorage.getItem('budget_transactions');
    const storedGoals = localStorage.getItem('budget_goals');

    if (storedTrans) {
      setTransactions(JSON.parse(storedTrans));
    } else {
      // First run: load example mock data
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.setItem('budget_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
    }

    if (storedGoals) {
      setGoals(JSON.parse(storedGoals));
    } else {
      setGoals(INITIAL_BUDGET_GOALS);
      localStorage.setItem('budget_goals', JSON.stringify(INITIAL_BUDGET_GOALS));
    }
  }, []);

  // Sync to local storage
  const saveTransactions = (newTrans: Transaction[]) => {
    setTransactions(newTrans);
    localStorage.setItem('budget_transactions', JSON.stringify(newTrans));
  };

  const saveGoals = (newGoals: BudgetGoal[]) => {
    setGoals(newGoals);
    localStorage.setItem('budget_goals', JSON.stringify(newGoals));
  };

  // Toast helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Handle transaction save (create/update)
  const handleSaveTransaction = (data: {
    id?: string;
    type: 'income' | 'expense';
    description: string;
    amount: number;
    category: string;
    date: string;
    notes?: string;
  }) => {
    if (data.id) {
      // Edit mode
      const updated = transactions.map(t => {
        if (t.id === data.id) {
          return {
            ...t,
            type: data.type,
            description: data.description,
            amount: data.amount,
            category: data.category,
            date: data.date,
            notes: data.notes
          };
        }
        return t;
      });
      saveTransactions(updated);
      setEditingTransaction(null);
      triggerToast('Lançamento atualizado com sucesso! ✏️');
    } else {
      // Create mode
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        type: data.type,
        description: data.description,
        amount: data.amount,
        category: data.category,
        date: data.date,
        notes: data.notes
      };
      saveTransactions([newTx, ...transactions]);
      triggerToast('Novo lançamento adicionado! 💸');
    }
  };

  // Handle edit request
  const handleEditRequest = (t: Transaction) => {
    setEditingTransaction(t);
    // Scroll form into view for mobile users nicely
    const element = document.getElementById('transaction-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle delete request
  const handleDeleteRequest = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este lançamento?')) {
      const remaining = transactions.filter(t => t.id !== id);
      saveTransactions(remaining);
      if (editingTransaction?.id === id) {
        setEditingTransaction(null);
      }
      triggerToast('Lançamento excluído com sucesso! 🗑️');
    }
  };

  // Update category budget goals limit
  const handleUpdateGoal = (category: string, limit: number) => {
    const exists = goals.some(g => g.category === category);
    let updated: BudgetGoal[];
    if (exists) {
      updated = goals.map(g => g.category === category ? { ...g, limit } : g);
    } else {
      updated = [...goals, { category, limit }];
    }
    saveGoals(updated);
    triggerToast('Limite de categoria atualizado! 🎯');
  };

  // Reset to default sample mock data
  const handleResetToMockData = () => {
    if (confirm('Deseja redefinir todo o orçamento para o modelo demonstrativo? Seus dados antigos serão sobrescritos.')) {
      saveTransactions(INITIAL_TRANSACTIONS);
      saveGoals(INITIAL_BUDGET_GOALS);
      setEditingTransaction(null);
      setFilters({
        ...filters,
        month: '2026-06' // Reset dynamic filter month to sample
      });
      triggerToast('Orçamento demonstrativo carregado! 📊');
    }
  };

  // Clear all database
  const handleClearAll = () => {
    if (confirm('ATENÇÃO: Deseja apagar absolutamente todos os lançamentos e limites? Esta ação é irreversível.')) {
      saveTransactions([]);
      saveGoals([]);
      setEditingTransaction(null);
      triggerToast('Seu orçamento foi totalmente resetado. Prontinho para novos lançamentos! 🧹');
    }
  };

  // Export to JSON backup
  const handleExportBackup = () => {
    const backupData = {
      transactions,
      goals,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_orcamento_familiar_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast('Backup exportado com sucesso! Seus dados estão seguros. 📥');
  };

  // Import JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed.transactions)) {
          saveTransactions(parsed.transactions);
          if (Array.isArray(parsed.goals)) {
            saveGoals(parsed.goals);
          }
          triggerToast('Backup importado com sucesso! Dados restaurados funcionam perfeitamente. 🎯');
          setIsBackupSectionOpen(false);
        } else {
          alert('Formato de arquivo inválido. Certifique-se de usar um arquivo JSON de backup exportado anteriormente.');
        }
      } catch (err) {
        alert('Erro ao processar o arquivo. Verifique se o formato está correto.');
      }
    };
    reader.readAsText(file);
  };

  // Calculations for current selected month filters (or overall)
  const activeMonthTransactions = transactions.filter(t => {
    if (filters.month) {
      return t.date.startsWith(filters.month);
    }
    return true;
  });

  const totalIncome = activeMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = activeMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${cfg.bodyBg} ${cfg.textBody} font-sans`} id="app-root">
      {/* Toast Alert banner relative state */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-55 bg-slate-900 border border-slate-700 text-white text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CategoryIcon name="CheckCircle2" className="text-emerald-500 shrink-0" size={16} />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Main Container Wrapper */}
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10 space-y-6">
        
        {/* Modern Elegant Floating Header */}
        <header className={`border rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs ${cfg.card}`} id="main-header">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full md:w-auto">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-2xl shadow-md shrink-0 ${theme === 'copa' ? 'bg-yellow-400 text-emerald-950 animate-bounce' : 'bg-indigo-600 text-white'}`}>
                {theme === 'copa' ? <CategoryIcon name="Trophy" size={26} /> : <CategoryIcon name="Wallet" size={26} />}
              </div>
              <div>
                <h1 className={`text-xl md:text-2xl font-black tracking-tight ${cfg.textHeading}`}>Finanças da Família</h1>
                <p className={`text-xs font-semibold ${cfg.textMuted}`}>Controle simplificado e saudável de ganhos, gastos e limites mensais.</p>
              </div>
            </div>

            {/* Theme Switcher Toggle Slider */}
            <div className={`flex items-center gap-1 p-1 rounded-xl self-start sm:self-auto border ${theme === 'branco' ? 'bg-slate-50 border-slate-100' : theme === 'preto' ? 'bg-zinc-900 border-zinc-800' : 'bg-emerald-900/60 border-emerald-800/40'}`}>
              <button
                onClick={() => handleThemeChange('branco')}
                title="Visual Branco / Claro"
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  theme === 'branco'
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>⚪</span> <span className="hidden leading-none sm:inline">Branco</span>
              </button>
              <button
                onClick={() => handleThemeChange('preto')}
                title="Visual Preto / Escuro"
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  theme === 'preto'
                    ? 'bg-zinc-800 text-white shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <span>⚫</span> <span className="hidden leading-none sm:inline">Preto</span>
              </button>
              <button
                onClick={() => handleThemeChange('copa')}
                title="Visual da Copa do Mundo"
                className={`px-2.5 py-1 text-[11px] font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  theme === 'copa'
                    ? 'bg-yellow-400 text-emerald-950 shadow-sm'
                    : 'text-yellow-500 hover:text-yellow-300'
                }`}
              >
                <span>⚽</span> <span className="hidden leading-none sm:inline">Copa</span>
              </button>
            </div>
          </div>

          {/* Quick Config Actions */}
          <div className={`flex flex-wrap items-center gap-2 border-t pt-3 md:border-0 md:pt-0 ${theme === 'branco' ? 'border-slate-100' : 'border-zinc-800'}`}>
            <button
              onClick={() => setIsBackupSectionOpen(!isBackupSectionOpen)}
              className={`px-3.5 py-1.5 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer border ${cfg.btnSecondary}`}
            >
              <CategoryIcon name="Download" size={13} />
              Backup / Importar
            </button>
            <button
              onClick={handleResetToMockData}
              className={`px-3.5 py-1.5 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer border ${theme === 'copa' ? 'bg-yellow-400 text-emerald-950 hover:bg-yellow-300 border-none' : 'bg-emerald-50 text-emerald-800 border-emerald-100 hover:bg-emerald-100/10'}`}
              title="Carrega dados fictícios para fins de teste"
            >
              <CategoryIcon name="Target" size={13} />
              Ver Exemplo
            </button>
            <button
              onClick={handleClearAll}
              className={`px-3.5 py-1.5 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer border ${theme === 'copa' ? 'bg-rose-600 text-white hover:bg-rose-700 border-none' : 'bg-rose-50 text-rose-700 border-rose-100/50 hover:bg-rose-100/10'}`}
            >
              <CategoryIcon name="Trash2" size={13} />
              Limpar Tudo
            </button>
          </div>
        </header>

        {/* Dynamic Backup Section Drawer */}
        {isBackupSectionOpen && (
          <div className={`border p-5 rounded-2xl space-y-3 animate-fadeIn ${cfg.secondaryCardBg}`} id="drawer-backup">
            <h3 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${cfg.textHeading}`}>
              <CategoryIcon name="FileText" size={14} /> Importar & Exportar Backup Orçamentário
            </h3>
            <p className={`text-xs leading-relaxed max-w-2xl ${cfg.textMuted}`}>
              Nossos dados são salvos offline no armazenamento interno do seu navegador (`localStorage`). Use as opções abaixo para criar um arquivo de segurança no seu computador e poder restaurar quando quiser.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleExportBackup}
                className={`px-4 py-2 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${theme === 'copa' ? 'bg-yellow-400 text-emerald-950 hover:bg-yellow-300' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
              >
                <CategoryIcon name="Download" size={14} /> Exportar Arquivo de Backup
              </button>
              
              <label className={`px-4 py-2 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${theme === 'copa' ? 'bg-emerald-700 text-yellow-300 hover:bg-emerald-650' : 'bg-slate-800 text-white hover:bg-slate-900'}`}>
                <CategoryIcon name="Upload" size={14} /> Importar Arquivo de Backup
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>

              <button
                onClick={() => setIsBackupSectionOpen(false)}
                className={`px-3.5 py-2 text-xs font-bold cursor-pointer hover:underline ${cfg.textMuted}`}
              >
                Voltar
              </button>
            </div>
          </div>
        )}

        {/* Demo Data Alert Note Banner if transactions match exactly the INITIAL_TRANSACTIONS */}
        {transactions.length === INITIAL_TRANSACTIONS.length && 
         JSON.stringify(transactions[0]?.description) === JSON.stringify(INITIAL_TRANSACTIONS[0]?.description) && (
          <div className={`p-4 rounded-2xl flex items-start gap-3 animate-pulse border ${theme === 'branco' ? 'bg-sky-50 border-sky-100 text-sky-800' : theme === 'preto' ? 'bg-zinc-850/60 border-zinc-800 text-zinc-200' : 'bg-emerald-900/60 border-yellow-500/10 text-yellow-100'}`} id="alert-demo-data">
            <div className={`mt-0.5 shrink-0 ${theme === 'copa' ? 'text-yellow-400' : 'text-sky-600'}`}>
              <CategoryIcon name="CheckCircle2" size={18} />
            </div>
            <div>
              <p className={`text-xs font-bold leading-normal ${cfg.textHeading}`}>
                Você está visualizando os dados de exemplo! 📊
              </p>
              <p className={`text-[11px] mt-0.5 leading-relaxed ${theme === 'branco' ? 'text-sky-700' : theme === 'preto' ? 'text-zinc-400' : 'text-emerald-100/80'}`}>
                Preparamos uma projeção orçamentária para a família de Marília para ilustrar como os saldos, as barras de metas por categorias e os gráficos reagem. Sinta-se à vontade para excluir os lançamentos, editar os limites ou apertar o botão <strong className="font-extrabold cursor-pointer underline text-rose-500" onClick={handleClearAll}>"Limpar Tudo"</strong> para preencher o seu orçamento de forma limpa.
              </p>
            </div>
          </div>
        )}

        {/* 1. Metrics summary widgets row */}
        <BudgetSummary 
          totalIncome={totalIncome} 
          totalExpenses={totalExpenses} 
          theme={theme}
        />

        {/* 2. Visual Charts representation */}
        <BudgetCharts 
          transactions={activeMonthTransactions} 
          theme={theme}
        />

        {/* Gemini AI Powered Financial Advisor */}
        <GeminiAnalytics 
          transactions={activeMonthTransactions} 
          goals={goals} 
          currentMonth={filters.month || '2026-06'} 
          theme={theme}
        />

        {/* 3. Main Split workflow grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* List database */}
            <TransactionList 
              transactions={transactions}
              onEdit={handleEditRequest}
              onDelete={handleDeleteRequest}
              filters={filters}
              onFiltersChange={setFilters}
              theme={theme}
            />
          </div>

          <div className="space-y-6">
            {/* Fast launch Input form */}
            <TransactionForm 
              editingTransaction={editingTransaction}
              onSave={handleSaveTransaction}
              onCancel={() => setEditingTransaction(null)}
              theme={theme}
            />

            {/* Limits per core expenditure */}
            <MonthlyLimits 
              goals={goals}
              transactions={activeMonthTransactions}
              onUpdateGoal={handleUpdateGoal}
              theme={theme}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
