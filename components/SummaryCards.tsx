'use client';

import { TrendingUp, Receipt, Calendar, Tag } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { getCategoryEmoji } from '@/utils/categories';
import { Category } from '@/types/expense';

interface SummaryCardsProps {
  total: number;
  thisMonth: number;
  count: number;
  avgPerExpense: number;
  topCategory: Category | null;
}

export default function SummaryCards({ total, thisMonth, count, avgPerExpense, topCategory }: SummaryCardsProps) {
  const cards = [
    {
      label: 'This Month',
      value: formatCurrency(thisMonth),
      sub: 'Current month spending',
      icon: Calendar,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      label: 'Total Spent',
      value: formatCurrency(total),
      sub: 'All time total',
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Expenses',
      value: count.toString(),
      sub: 'Total transactions',
      icon: Receipt,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
    {
      label: 'Avg per Expense',
      value: count > 0 ? formatCurrency(avgPerExpense) : '—',
      sub: 'Average transaction',
      icon: Tag,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, sub, icon: Icon, color, bg }) => (
        <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon size={18} className={color} />
            </div>
            {label === 'This Month' && topCategory && (
              <span className="text-xs text-gray-400">{getCategoryEmoji(topCategory)} Top</span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900 leading-tight">{value}</p>
          <p className="text-xs text-slate-500 mt-1">{sub}</p>
          <p className="text-xs font-medium text-slate-600 mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}
