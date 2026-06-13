import { CategorySpec } from './types';

export const EXPENSE_CATEGORIES: CategorySpec[] = [
  { id: 'alimentacao', name: 'Alimentação', iconName: 'Utensils', color: 'amber', bgClass: 'bg-amber-50', textClass: 'text-amber-600' },
  { id: 'moradia', name: 'Moradia', iconName: 'Home', color: 'blue', bgClass: 'bg-blue-50', textClass: 'text-blue-600' },
  { id: 'transporte', name: 'Transporte', iconName: 'Car', color: 'sky', bgClass: 'bg-sky-50', textClass: 'text-sky-600' },
  { id: 'saude', name: 'Saúde & Bem-estar', iconName: 'HeartPulse', color: 'rose', bgClass: 'bg-rose-50', textClass: 'text-rose-600' },
  { id: 'educacao', name: 'Educação', iconName: 'GraduationCap', color: 'indigo', bgClass: 'bg-indigo-50', textClass: 'text-indigo-600' },
  { id: 'lazer', name: 'Lazer & Entretenimento', iconName: 'Sparkles', color: 'purple', bgClass: 'bg-purple-50', textClass: 'text-purple-600' },
  { id: 'servicos', name: 'Contas & Serviços', iconName: 'Zap', color: 'yellow', bgClass: 'bg-yellow-50', textClass: 'text-yellow-600' },
  { id: 'outros', name: 'Outros Gastos', iconName: 'CreditCard', color: 'slate', bgClass: 'bg-slate-50', textClass: 'text-slate-500' },
];

export const INCOME_CATEGORIES: CategorySpec[] = [
  { id: 'salario', name: 'Salário', iconName: 'Briefcase', color: 'emerald', bgClass: 'bg-emerald-50', textClass: 'text-emerald-700' },
  { id: 'investimentos', name: 'Investimentos', iconName: 'TrendingUp', color: 'teal', bgClass: 'bg-teal-50', textClass: 'text-teal-700' },
  { id: 'freelance', name: 'Trabalho Extra / Freela', iconName: 'Laptop', color: 'green', bgClass: 'bg-green-50', textClass: 'text-green-700' },
  { id: 'outros_ganhos', name: 'Outros Ganhos', iconName: 'Wallet', color: 'lime', bgClass: 'bg-lime-50', textClass: 'text-lime-700' },
];

export function getCategoryById(id: string): CategorySpec {
  const all = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  const found = all.find(c => c.id === id || c.name === id);
  if (found) return found;
  return { id: 'outros', name: id || 'Outros', iconName: 'HelpCircle', color: 'slate', bgClass: 'bg-slate-50', textClass: 'text-slate-500' };
}
