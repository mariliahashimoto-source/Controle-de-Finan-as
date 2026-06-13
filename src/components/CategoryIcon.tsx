import React from 'react';
import * as Icons from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
  size?: number;
}

export function CategoryIcon({ name, className = '', size = 18 }: CategoryIconProps) {
  // Map specific keys to lucide icons
  const iconMap: Record<string, keyof typeof Icons> = {
    // Expense icon mapping
    'Utensils': 'Utensils',
    'Home': 'Home',
    'Car': 'Car',
    'HeartPulse': 'HeartPulse',
    'GraduationCap': 'GraduationCap',
    'Sparkles': 'Sparkles',
    'Zap': 'Zap',
    'CreditCard': 'CreditCard',
    
    // Income icon mapping
    'Briefcase': 'Briefcase',
    'TrendingUp': 'TrendingUp',
    'Laptop': 'Laptop',
    'Wallet': 'Wallet',
    
    // Utility icons
    'HelpCircle': 'HelpCircle',
    'Trash2': 'Trash2',
    'Plus': 'Plus',
    'Edit': 'Edit',
    'Search': 'Search',
    'Filter': 'Filter',
    'TrendingDown': 'TrendingDown',
    'DollarSign': 'DollarSign',
    'Calendar': 'Calendar',
    'Download': 'Download',
    'Upload': 'Upload',
    'AlertTriangle': 'AlertTriangle',
    'CheckCircle2': 'CheckCircle2',
    'Target': 'Target',
    'FileText': 'FileText',
  };

  const lucideKey = iconMap[name] || 'HelpCircle';
  const IconComponent = Icons[lucideKey] as React.ComponentType<{ className?: string; size?: number }>;

  if (!IconComponent) {
    return <Icons.HelpCircle className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
}
