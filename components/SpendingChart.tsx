'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CategorySummary } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { getCategoryColor, getCategoryEmoji } from '@/utils/categories';
import { Category } from '@/types/expense';

interface SpendingChartProps {
  data: CategorySummary[];
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { category: Category } }> }) {
  if (!active || !payload?.length) return null;
  const { value, payload: { category } } = payload[0];
  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-xl px-4 py-2.5">
      <p className="text-sm font-semibold text-slate-800">{getCategoryEmoji(category)} {category}</p>
      <p className="text-lg font-bold text-slate-900">{formatCurrency(value)}</p>
    </div>
  );
}

export default function SpendingChart({ data }: SpendingChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        No spending data yet
      </div>
    );
  }

  const chartData = data.map(d => ({ category: d.category, amount: d.total, percentage: d.percentage }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `$${v}`}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
          <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
            {chartData.map(entry => (
              <Cell key={entry.category} fill={getCategoryColor(entry.category as Category)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="mt-3 space-y-2">
        {data.slice(0, 4).map(d => (
          <div key={d.category} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: getCategoryColor(d.category) }} />
            <span className="text-xs text-slate-600 flex-1">{d.category}</span>
            <span className="text-xs font-semibold text-slate-700">{formatCurrency(d.total)}</span>
            <span className="text-xs text-slate-400 w-10 text-right">{d.percentage.toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
