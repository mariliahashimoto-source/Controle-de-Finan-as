export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface CategorySpec {
  id: string;
  name: string;
  iconName: string;
  color: string; // e.g., 'emerald', 'rose', etc.
  bgClass: string;
  textClass: string;
}

export interface BudgetGoal {
  category: string;
  limit: number;
}

export interface BudgetFilters {
  searchTerm: string;
  type: 'all' | 'income' | 'expense';
  category: string;
  month: string; // YYYY-MM
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
}
