'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CategorySummary } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { getCategoryColor, getCategoryEmoji } from '@/utils/categories';
import { Category } from '@/types/expense';

interface CategoryBreakdownProps {
  data: CategorySummary[];
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: CategorySummary }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-xl px-4 py-2.5">
      <p className="text-sm font-semibold text-slate-800">{getCategoryEmoji(d.category)} {d.category}</p>
      <p className="text-base font-bold text-slate-900">{formatCurrency(d.total)}</p>
      <p className="text-xs text-slate-400">{d.count} expense{d.count !== 1 ? 's' : ''} · {d.percentage.toFixed(1)}%</p>
    </div>
  );
}

function CustomLegend({ data }: { data: CategorySummary[] }) {
  return (
    <div className="space-y-2 mt-4">
      {data.map(d => (
        <div key={d.category} className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: getCategoryColor(d.category) }} />
          <span className="text-sm text-slate-600 flex-1">{getCategoryEmoji(d.category)} {d.category}</span>
          <span className="text-sm font-semibold text-slate-800">{formatCurrency(d.total)}</span>
          <span className="text-xs text-slate-400 w-10 text-right">{d.percentage.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

export default function CategoryBreakdown({ data }: CategoryBreakdownProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        No category data yet
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={3}
            dataKey="total"
          >
            {data.map(entry => (
              <Cell key={entry.category} fill={getCategoryColor(entry.category)} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <CustomLegend data={data} />
    </div>
  );
}
