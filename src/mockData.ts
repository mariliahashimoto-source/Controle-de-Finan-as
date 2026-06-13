import { Transaction, BudgetGoal } from './types';

// Let's generate dates dynamically around the current year and month (2026-06)
const currentYearAndMonth = '2026-06';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // INCOMES
  {
    id: 'inc-1',
    type: 'income',
    description: 'Salário Principal Marília',
    amount: 6200.00,
    category: 'salario',
    date: `${currentYearAndMonth}-01`,
    notes: 'Trabalho corporativo fixo'
  },
  {
    id: 'inc-2',
    type: 'income',
    description: 'Rendimento Fundos Imobiliários',
    amount: 340.50,
    category: 'investimentos',
    date: `${currentYearAndMonth}-10`,
    notes: 'Rendimento mensal automático'
  },
  {
    id: 'inc-3',
    type: 'income',
    description: 'Projeto de Design Freelance',
    amount: 1500.00,
    category: 'freelance',
    date: `${currentYearAndMonth}-12`,
    notes: 'Criação de logotipo e identidade visual'
  },
  {
    id: 'inc-4',
    type: 'income',
    description: 'Salário Parceiro(a)',
    amount: 4500.00,
    category: 'salario',
    date: `${currentYearAndMonth}-05`,
  },

  // EXPENSES
  {
    id: 'exp-1',
    type: 'expense',
    description: 'Aluguel do Apartamento',
    amount: 2300.00,
    category: 'moradia',
    date: `${currentYearAndMonth}-01`,
    notes: 'Pago com transferência bancária'
  },
  {
    id: 'exp-2',
    type: 'expense',
    description: 'Supermercado Mensal Pão de Açúcar',
    amount: 980.50,
    category: 'alimentacao',
    date: `${currentYearAndMonth}-03`,
  },
  {
    id: 'exp-3',
    type: 'expense',
    description: 'Combustível Posto Ipiranga',
    amount: 220.00,
    category: 'transporte',
    date: `${currentYearAndMonth}-04`,
  },
  {
    id: 'exp-4',
    type: 'expense',
    description: 'Fatura de Energia Enel',
    amount: 285.40,
    category: 'servicos',
    date: `${currentYearAndMonth}-05`,
    notes: 'Flutuou devido ao uso de ar condicionado'
  },
  {
    id: 'exp-5',
    type: 'expense',
    description: 'Plano de Internet & TV Claro',
    amount: 169.90,
    category: 'servicos',
    date: `${currentYearAndMonth}-05`,
  },
  {
    id: 'exp-6',
    type: 'expense',
    description: 'Cinema e Jantar de Fim de Semana',
    amount: 340.00,
    category: 'lazer',
    date: `${currentYearAndMonth}-06`,
    notes: 'Jantar no Outback e ingressos de cinema'
  },
  {
    id: 'exp-7',
    type: 'expense',
    description: 'Consulta Pediátrica',
    amount: 450.00,
    category: 'saude',
    date: `${currentYearAndMonth}-08`,
  },
  {
    id: 'exp-8',
    type: 'expense',
    description: 'Mensalidade da Escola / Cursinho',
    amount: 1200.00,
    category: 'educacao',
    date: `${currentYearAndMonth}-05`,
  },
  {
    id: 'exp-9',
    type: 'expense',
    description: 'Uber e Estacionamento',
    amount: 115.00,
    category: 'transporte',
    date: `${currentYearAndMonth}-11`,
  },
  {
    id: 'exp-10',
    type: 'expense',
    description: 'Sacola de Frutas e Feira Orgânica',
    amount: 145.00,
    category: 'alimentacao',
    date: `${currentYearAndMonth}-12`,
    notes: 'Feira livre do bairro'
  },
];

export const INITIAL_BUDGET_GOALS: BudgetGoal[] = [
  { category: 'alimentacao', limit: 1400.00 },
  { category: 'moradia', limit: 2500.00 },
  { category: 'transporte', limit: 600.00 },
  { category: 'saude', limit: 800.00 },
  { category: 'educacao', limit: 1500.00 },
  { category: 'lazer', limit: 800.00 },
  { category: 'servicos', limit: 600.00 },
  { category: 'outros', limit: 400.00 },
];
