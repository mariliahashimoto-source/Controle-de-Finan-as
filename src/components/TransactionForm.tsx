import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../categories';
import { CategoryIcon } from './CategoryIcon';
import { AppTheme, THEME_CONFIGS } from '../theme';

interface TransactionFormProps {
  editingTransaction: Transaction | null;
  onSave: (transactionData: {
    id?: string;
    type: TransactionType;
    description: string;
    amount: number;
    category: string;
    date: string;
    notes?: string;
  }) => void;
  onCancel: () => void;
  theme: AppTheme;
}

export function TransactionForm({ editingTransaction, onSave, onCancel, theme }: TransactionFormProps) {
  const cfg = THEME_CONFIGS[theme];
  const [type, setType] = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset or pre-fill form fields when editingTransaction changes
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNotes(editingTransaction.notes || '');
      setErrors({});
    } else {
      // Set to defaults
      setType('expense');
      setDescription('');
      setAmount('');
      setCategory(EXPENSE_CATEGORIES[0]?.id || '');
      // Format today
      const today = new Date().toISOString().split('T')[0];
      setDate(today);
      setNotes('');
      setErrors({});
    }
  }, [editingTransaction]);

  // When type changes, make sure category resets to appropriate list default
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const list = newType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    setCategory(list[0]?.id || '');
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!description.trim()) {
      newErrors.description = 'A descrição é obrigatória.';
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Insira um valor maior que zero.';
    }
    if (!category) {
      newErrors.category = 'Selecione uma categoria.';
    }
    if (!date) {
      newErrors.date = 'Selecione uma data válida.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: editingTransaction?.id,
      type,
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date,
      notes: notes.trim() || undefined,
    });

    if (!editingTransaction) {
      // Clear for next manual launch
      setDescription('');
      setAmount('');
      setNotes('');
    }
  };

  const categoriesToUse = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const isEditing = !!editingTransaction;

  const toggleBtnUnselectedClass = theme === 'branco'
    ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
    : theme === 'preto'
      ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
      : 'text-emerald-100/70 hover:text-yellow-300 hover:bg-emerald-800/40';

  const descFieldBorder = errors.description 
    ? 'border-rose-400 focus:border-rose-500' 
    : type === 'expense' 
      ? `${cfg.inputBorder} focus:border-rose-400`
      : `${cfg.inputBorder} ${theme === 'copa' ? 'focus:border-yellow-400' : 'focus:border-emerald-500'}`;

  const amountFieldBorder = errors.amount 
    ? 'border-rose-400 focus:border-rose-500' 
    : type === 'expense' 
      ? `${cfg.inputBorder} focus:border-rose-400`
      : `${cfg.inputBorder} ${theme === 'copa' ? 'focus:border-yellow-400' : 'focus:border-emerald-500'}`;

  const dateFieldBorder = errors.date 
    ? 'border-rose-400 focus:border-rose-500' 
    : type === 'expense' 
      ? `${cfg.inputBorder} focus:border-rose-400`
      : `${cfg.inputBorder} ${theme === 'copa' ? 'focus:border-yellow-400' : 'focus:border-emerald-500'}`;

  const categoryFieldBorder = errors.category 
    ? 'border-rose-400 focus:border-rose-500' 
    : type === 'expense' 
      ? `${cfg.inputBorder} focus:border-rose-400`
      : `${cfg.inputBorder} ${theme === 'copa' ? 'focus:border-yellow-400' : 'focus:border-emerald-500'}`;

  const notesFieldBorder = type === 'expense' 
    ? `${cfg.inputBorder} focus:border-rose-400`
    : `${cfg.inputBorder} ${theme === 'copa' ? 'focus:border-yellow-400' : 'focus:border-emerald-500'}`;

  const submitButtonColor = type === 'expense'
    ? 'bg-gradient-to-r from-rose-500 to-rose-600 focus:ring-2 focus:ring-rose-350 hover:from-rose-600 hover:to-rose-700'
    : theme === 'copa'
      ? 'bg-yellow-400 text-emerald-950 font-black hover:bg-yellow-300'
      : 'bg-gradient-to-r from-emerald-600 to-emerald-700 focus:ring-2 focus:ring-emerald-350 hover:from-emerald-700 hover:to-emerald-850';

  return (
    <div className={`border rounded-2xl p-5 ${cfg.card}`} id="transaction-form">
      <div className={`flex items-center justify-between mb-4 pb-3 border-b ${cfg.divider}`}>
        <h3 className={`font-bold text-sm ${cfg.textHeading}`}>
          {isEditing ? '✏️ Editar Lançamento' : '💸 Novo Lançamento'}
        </h3>
        {isEditing && (
          <button 
            type="button" 
            onClick={onCancel}
            className={`text-xs font-bold hover:underline cursor-pointer ${theme === 'copa' ? 'text-yellow-400' : 'text-slate-400'}`}
          >
            Cancelar edição
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle Segmented Control */}
        <div>
          <label className={`block text-[11px] font-bold uppercase tracking-wider mb-2 ${cfg.textMuted}`}>
            Tipo de Transação
          </label>
          <div className={`grid grid-cols-2 gap-2 p-1.5 rounded-xl border ${cfg.secondaryCardBg} ${theme === 'branco' ? 'border-slate-100' : theme === 'preto' ? 'border-zinc-850' : 'border-emerald-800/20'}`}>
            <button
              type="button"
              id="btn-toggle-expense"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : toggleBtnUnselectedClass
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Gasto (Despesa)
            </button>
            <button
              type="button"
              id="btn-toggle-income"
              onClick={() => handleTypeChange('income')}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'income'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : toggleBtnUnselectedClass
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Ganho (Receita)
            </button>
          </div>
        </div>

        {/* Description Field */}
        <div>
          <label htmlFor="description" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${cfg.textMuted}`}>
            Descrição / Título
          </label>
          <input
            type="text"
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Mercado do mês, Combustível, Salário..."
            className={`w-full px-3.5 py-2.5 text-xs rounded-xl focus:outline-hidden transition-all border ${cfg.inputBg} ${cfg.inputText} ${descFieldBorder}`}
          />
          {errors.description && (
            <p className="text-[10px] text-rose-500 font-extrabold mt-1 inline-flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-rose-500" /> {errors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Amount Field */}
          <div>
            <label htmlFor="amount" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${cfg.textMuted}`}>
              Valor (R$)
            </label>
            <div className="relative">
              <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold ${cfg.textMuted}`}>R$</span>
              <input
                type="number"
                step="0.01"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className={`w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl focus:outline-hidden transition-all border p-1 ${cfg.inputBg} ${cfg.inputText} ${amountFieldBorder}`}
              />
            </div>
            {errors.amount && (
              <p className="text-[10px] text-rose-500 font-extrabold mt-1 inline-flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-rose-500" /> {errors.amount}
              </p>
            )}
          </div>

          {/* Date Field */}
          <div>
            <label htmlFor="date" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${cfg.textMuted}`}>
              Data
            </label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full px-3.5 py-2.5 text-xs rounded-xl focus:outline-hidden transition-all border ${cfg.inputBg} ${cfg.inputText} ${dateFieldBorder}`}
            />
            {errors.date && (
              <p className="text-[10px] text-rose-500 font-extrabold mt-1 inline-flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-rose-500" /> {errors.date}
              </p>
            )}
          </div>
        </div>

        {/* Category Field */}
        <div>
          <label htmlFor="category" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${cfg.textMuted}`}>
            Categoria
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`w-full px-3.5 py-2.5 text-xs rounded-xl focus:outline-hidden transition-all border ${cfg.inputBg} ${cfg.inputText} ${categoryFieldBorder}`}
          >
            {categoriesToUse.map((c) => (
              <option key={c.id} value={c.id} className={theme !== 'branco' ? 'bg-zinc-900 text-white' : ''}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-[10px] text-rose-500 font-extrabold mt-1 inline-flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-rose-500" /> {errors.category}
            </p>
          )}
        </div>

        {/* Notes Paragraph */}
        <div>
          <label htmlFor="notes" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${cfg.textMuted}`}>
            Notas / Observações <span className={`text-[9px] font-normal ${cfg.textMuted}`}>(Opcional)</span>
          </label>
          <textarea
            id="notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Alguma nota explicativa para esse lançamento..."
            className={`w-full px-3.5 py-2.5 text-xs rounded-xl focus:outline-hidden transition-all resize-none border ${cfg.inputBg} ${cfg.inputText} ${notesFieldBorder}`}
          />
        </div>

        {/* Save button */}
        <button
          type="submit"
          id="btn-submit-transaction"
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer ${submitButtonColor}`}
        >
          <CategoryIcon name="CheckCircle2" size={16} />
          {isEditing ? 'Salvar Alterações' : 'Adicionar ao Fluxo'}
        </button>
      </form>
    </div>
  );
}
