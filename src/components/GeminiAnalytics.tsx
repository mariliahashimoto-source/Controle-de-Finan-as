import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, BudgetGoal } from '../types';
import { getCategoryById } from '../categories';
import { CategoryIcon } from './CategoryIcon';
import { AppTheme, THEME_CONFIGS } from '../theme';

interface GeminiAnalyticsProps {
  transactions: Transaction[];
  goals: BudgetGoal[];
  currentMonth: string;
  theme: AppTheme;
}

interface SavingTip {
  title: string;
  category: string;
  description: string;
  estimatedSaving: string;
}

interface AnalysisResult {
  tips: SavingTip[];
  financialHealthScore: number;
  summaryComment: string;
  analyzedAt: string;
  txHash: string; // Used to detect if transaction list changed
}

export function GeminiAnalytics({ transactions, goals, currentMonth, theme }: GeminiAnalyticsProps) {
  const cfg = THEME_CONFIGS[theme];
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  // Generate a simple hash representation of active transactions to detect changes
  const getTxHash = () => {
    const key = `${currentMonth}-${transactions.length}-${transactions.reduce((sum, t) => sum + t.amount, 0)}`;
    return key;
  };

  // Load from localStorage on mount and check if transactions are still identical
  useEffect(() => {
    const stored = localStorage.getItem(`gemini_analysis_${currentMonth}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as AnalysisResult;
        // If transactions didn't change, restore previous analysis
        if (parsed.txHash === getTxHash()) {
          setAnalysis(parsed);
        }
      } catch (err) {
        // Safe fallback
      }
    }
  }, [transactions, goals, currentMonth]);

  // Loading animation message switcher
  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % 4);
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const loadingMessages = [
    "Compilando todos os lançamentos do mês...",
    "Cruzando gastos contra metas de limites por categoria...",
    "Simulando cenários com a Inteligência Artificial Gemini...",
    "Estruturando 3 conselhos de economia sob medida para você..."
  ];

  const handleRunAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/analyze-expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transactions,
          goals,
          month: currentMonth
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Erro de conexão (${response.status})`);
      }

      const data = await response.json();
      
      const result: AnalysisResult = {
        tips: data.tips || [],
        financialHealthScore: typeof data.financialHealthScore === 'number' ? data.financialHealthScore : 70,
        summaryComment: data.summaryComment || 'Análise concluída com base nos dados fornecidos.',
        analyzedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        txHash: getTxHash()
      };

      setAnalysis(result);
      localStorage.setItem(`gemini_analysis_${currentMonth}`, JSON.stringify(result));
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Incapaz de obter análise no momento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  // Human readable month description
  const formatMonthLabel = (yearAndMonth: string) => {
    if (!yearAndMonth) return 'mês selecionado';
    const [year, month] = yearAndMonth.split('-');
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const mIdx = parseInt(month, 10) - 1;
    return `${monthNames[mIdx]} de ${year}`;
  };

  // Determine budget status
  const expenseCount = transactions.filter(t => t.type === 'expense').length;

  // Determine color theme for financial health score
  const getScoreColorClass = (score: number) => {
    if (score >= 80) return 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30';
    if (score >= 50) return 'text-amber-500 bg-amber-500/15 border-amber-500/30';
    return 'text-rose-500 bg-rose-500/15 border-rose-500/30';
  };

  const isUpToDate = analysis && analysis.txHash === getTxHash();

  const triggerButtonLoadingStyle = loading
    ? 'bg-slate-400 cursor-wait text-white'
    : theme === 'copa'
      ? 'bg-yellow-400 text-emerald-950 hover:bg-yellow-300 hover:scale-[1.01]'
      : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.01]';

  return (
    <div className={`border rounded-2xl p-5 mb-6 ${cfg.card}`} id="gemini-analytics">
      {/* Visual Header Banner */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b ${cfg.divider}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl shadow-xs ${theme === 'copa' ? 'bg-yellow-400 text-emerald-950 animate-pulse' : 'bg-indigo-600 text-white'}`}>
            <CategoryIcon name="Sparkles" size={20} className="animate-pulse" />
          </div>
          <div>
            <h3 className={`text-base font-bold flex items-center gap-2 ${cfg.textHeading}`}>
              Análise de Economia com Gemini
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${theme === 'copa' ? 'bg-yellow-400/20 text-yellow-300' : 'bg-indigo-100 text-indigo-700'}`}>IA</span>
            </h3>
            <p className={`text-xs ${cfg.textMuted}`}>Conselhos automatizados e métricas inteligentes para o mês atual.</p>
          </div>
        </div>

        {/* Trigger Button */}
        <div>
          {expenseCount === 0 ? (
            <button
              disabled
              className="px-4 py-2 bg-slate-100 dark:bg-zinc-800 text-slate-400 rounded-xl text-xs font-bold whitespace-nowrap cursor-not-allowed"
            >
              Sem gastos para analisar
            </button>
          ) : (
            <button
              onClick={handleRunAnalysis}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer hover:shadow-md ${triggerButtonLoadingStyle}`}
            >
              <CategoryIcon name="Sparkles" size={13} />
              {loading 
                ? 'Analisando...' 
                : analysis 
                  ? 'Refazer Análise IA' 
                  : 'Analisar Gastos com IA'
              }
            </button>
          )}
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="mt-5">
        
        {/* Error notification */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-200 text-xs flex items-start gap-2.5">
            <CategoryIcon name="AlertTriangle" size={16} className="shrink-0 mt-0.5 text-rose-500" />
            <div>
              <p className="font-bold">Houve um detalhe técnico:</p>
              <p className="mt-0.5">{error}. Verifique se adicionou sua chave Gemini nos Segredos do app.</p>
            </div>
          </div>
        )}

        {/* Loading State Skeleton & Banner */}
        {loading && (
          <div className="py-8 px-4 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative flex items-center justify-center">
              {/* Outer spin circle */}
              <div className={`absolute w-16 h-16 rounded-full border-4 border-t-yellow-400 animate-spin ${theme === 'branco' ? 'border-indigo-100 border-t-indigo-600' : theme === 'preto' ? 'border-zinc-800 border-t-indigo-500' : 'border-emerald-800 border-t-yellow-400'}`} />
              <div className={`p-4 rounded-full ${theme === 'copa' ? 'bg-yellow-400/20 text-yellow-300' : 'bg-indigo-50/70 text-indigo-500'}`}>
                <CategoryIcon name="Sparkles" size={24} className="animate-bounce" />
              </div>
            </div>
            
            <div className="space-y-1.5 max-w-sm">
              <p className={`text-xs font-bold ${cfg.textHeading}`}>Construindo relatórios inteligentes...</p>
              <p className={`text-[11px] font-semibold italic min-h-4 ${theme === 'copa' ? 'text-yellow-400' : 'text-indigo-600'}`}>
                "{loadingMessages[loadingStep]}"
              </p>
            </div>

            {/* Simulated Skeletons */}
            <div className="w-full space-y-2 pt-4 opacity-40">
              <div className="h-4 bg-slate-300/40 rounded-md w-3/4 mx-auto animate-pulse" />
              <div className="h-3 bg-slate-300/40 rounded-md w-5/6 mx-auto animate-pulse" />
              <div className="h-3 bg-slate-300/40 rounded-md w-1/2 mx-auto animate-pulse" />
            </div>
          </div>
        )}

        {/* Empty state when no analysis exists yet */}
        {!analysis && !loading && !error && (
          <div className={`py-6 px-4 border border-dashed rounded-2xl text-center ${theme === 'branco' ? 'bg-slate-50/50 border-slate-200' : theme === 'preto' ? 'bg-zinc-900 border-zinc-800' : 'bg-emerald-900/30 border-yellow-500/10'}`}>
            <div className={`p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 ${theme === 'copa' ? 'bg-yellow-400/15 text-yellow-300' : 'bg-indigo-50 text-indigo-600'}`}>
              <CategoryIcon name="Sparkles" size={20} />
            </div>
            <h4 className={`text-xs font-bold ${cfg.textHeading}`}>Dicas Inteligentes Otimizadas via IA</h4>
            <p className={`text-[11px] max-w-md mx-auto mt-1 leading-relaxed ${cfg.textMuted}`}>
              Descubra oportunidades ocultas para economizar em {formatMonthLabel(currentMonth)}. O Gemini avaliará os gastos cadastrados contra as suas metas mensais para sugerir estratégias práticas de poupança.
            </p>
            <button
              onClick={handleRunAnalysis}
              className={`mt-4 px-3.5 py-1.5 font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer ${theme === 'copa' ? 'bg-yellow-400 text-emerald-950 hover:bg-yellow-300' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
            >
              Analisar {formatMonthLabel(currentMonth)}
            </button>
          </div>
        )}

        {/* Render analysis results with exit/entrance animations using motion */}
        <AnimatePresence mode="wait">
          {analysis && !loading && !error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Highlight Dashboard Metrics: Health Rating & Comment */}
              <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-2xl items-center border ${cfg.secondaryCardBg}`}>
                {/* Visual Score Gauge */}
                <div className={`md:col-span-1 flex flex-col items-center justify-center text-center p-2 border-b md:border-b-0 md:border-r ${cfg.divider}`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${cfg.textMuted}`}>Saúde Financeira</span>
                  <div className={`w-16 h-16 rounded-full border flex items-center justify-center font-black text-lg ${getScoreColorClass(analysis.financialHealthScore)}`}>
                    {analysis.financialHealthScore}%
                  </div>
                  <span className={`text-[9px] mt-1 font-semibold ${cfg.textMuted}`}>Análise {analysis.analyzedAt}</span>
                </div>

                {/* AI Review Summary Comment */}
                <div className="md:col-span-3 py-2 px-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CategoryIcon name="FileText" size={14} className={theme === 'copa' ? 'text-yellow-400' : 'text-indigo-500'} />
                    <span className={`text-xs font-bold ${cfg.textHeading}`}>Diagnóstico do Consultor IA</span>
                  </div>
                  <p className={`text-xs leading-relaxed font-semibold ${cfg.textBody}`}>
                    "{analysis.summaryComment}"
                  </p>
                  
                  {/* Subtle alert indicator if transaction changed since analysis */}
                  {!isUpToDate && (
                    <div className="mt-2 text-[10px] text-amber-500 font-bold flex items-center gap-1.5 bg-amber-500/10 px-2 py-1 border border-amber-500/20 rounded-lg">
                      <CategoryIcon name="AlertTriangle" size={11} />
                      Novos lançamentos inseridos desde a última análise. Recomendável refazer para recálculo exato!
                    </div>
                  )}
                </div>
              </div>

              {/* 3 Personalized Tips Grid */}
              <div>
                <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 ${cfg.textMuted}`}>
                  🎯 Suas 3 Recomendações de Economia
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analysis.tips.map((tip, i) => {
                    const catSpec = getCategoryById(tip.category);
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`border rounded-2xl p-4 flex flex-col justify-between transition-all hover:scale-[1.01] ${cfg.card} ${theme === 'copa' ? 'hover:border-yellow-400/50' : 'hover:border-indigo-100'}`}
                      >
                        {/* Upper card header details */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${catSpec.bgClass} ${catSpec.textClass}`}>
                              <CategoryIcon name={catSpec.iconName} size={9} />
                              {catSpec.name}
                            </span>
                            <span className={`text-[10px] font-black ${theme === 'copa' ? 'text-yellow-400' : 'text-indigo-500'}`}>#Dica {i+1}</span>
                          </div>
                          
                          <h5 className={`text-xs font-bold leading-tight ${cfg.textHeading}`}>
                            {tip.title}
                          </h5>
                          
                          <p className={`text-[11px] leading-relaxed ${theme === 'branco' ? 'text-slate-500' : 'text-zinc-400'}`}>
                            {tip.description}
                          </p>
                        </div>

                        {/* Estimated target savings box */}
                        <div className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] ${cfg.divider}`}>
                          <span className={cfg.textMuted}>Economia Alvo:</span>
                          <span className={`font-bold px-2 py-0.5 rounded-lg text-[11px] ${theme === 'copa' ? 'bg-yellow-400/20 text-yellow-300' : 'bg-emerald-50 text-emerald-600'}`}>
                            {tip.estimatedSaving}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
