export type AppTheme = 'branco' | 'preto' | 'copa';

export interface ThemeStyles {
  bgPage: string;
  card: string;
  cardBorder: string;
  textHeading: string;
  textBody: string;
  textMuted: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  btnPrimary: string;
  btnSecondary: string;
  accentBadge: string;
  divider: string;
  tableHover: string;
  tableHead: string;
  secondaryCardBg: string;
}

export const THEME_CONFIGS: Record<AppTheme, ThemeStyles> = {
  branco: {
    bgPage: 'bg-slate-50 text-slate-800',
    card: 'bg-white border-slate-100 shadow-xs',
    cardBorder: 'border-slate-100',
    textHeading: 'text-slate-900',
    textBody: 'text-slate-800',
    textMuted: 'text-slate-400',
    inputBg: 'bg-slate-50',
    inputBorder: 'border-slate-100',
    inputText: 'text-slate-800 focus:bg-white',
    btnPrimary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-300',
    btnSecondary: 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100',
    accentBadge: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    divider: 'border-slate-100',
    tableHover: 'hover:bg-slate-50/50',
    tableHead: 'text-slate-400 border-slate-100',
    secondaryCardBg: 'bg-slate-50/50 border-slate-100',
  },
  preto: {
    bgPage: 'bg-zinc-950 text-zinc-100',
    card: 'bg-zinc-900 border-zinc-800 shadow-md',
    cardBorder: 'border-zinc-800',
    textHeading: 'text-white',
    textBody: 'text-zinc-200',
    textMuted: 'text-zinc-500',
    inputBg: 'bg-zinc-800',
    inputBorder: 'border-zinc-700',
    inputText: 'text-zinc-100 focus:bg-zinc-900 placeholder-zinc-500',
    btnPrimary: 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-indigo-500/10 focus:ring-indigo-800',
    btnSecondary: 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-750',
    accentBadge: 'bg-indigo-950/40 text-indigo-400 border-indigo-900/40',
    divider: 'border-zinc-800',
    tableHover: 'hover:bg-zinc-800/30',
    tableHead: 'text-zinc-500 border-zinc-800',
    secondaryCardBg: 'bg-zinc-850/60 border-zinc-800',
  },
  copa: {
    bgPage: 'bg-emerald-950 text-yellow-50',
    card: 'bg-emerald-900 border-yellow-500/20 shadow-lg shadow-emerald-950/20',
    cardBorder: 'border-yellow-500/20',
    textHeading: 'text-yellow-400',
    textBody: 'text-yellow-100/90',
    textMuted: 'text-emerald-300/50',
    inputBg: 'bg-emerald-800/40',
    inputBorder: 'border-emerald-700/60',
    inputText: 'text-yellow-100 focus:bg-emerald-900/80 placeholder-emerald-400/50',
    btnPrimary: 'bg-yellow-400 text-emerald-950 hover:bg-yellow-300 hover:shadow-yellow-400/20 font-black focus:ring-yellow-600',
    btnSecondary: 'bg-emerald-800/60 border-emerald-700 text-yellow-300 hover:bg-emerald-800',
    accentBadge: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
    divider: 'border-emerald-800/70',
    tableHover: 'hover:bg-emerald-800/20',
    tableHead: 'text-emerald-400/60 border-emerald-800/60',
    secondaryCardBg: 'bg-emerald-800/25 border-emerald-800/50',
  }
};
