'use client';

import { useMemo } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import MonthlyChart from '@/components/MonthlyChart';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import { formatCurrency } from '@/utils/currency';
import { getCategoryEmoji, getCategoryColor } from '@/utils/categories';
import { Category } from '@/types/expense';
import { getMonthKey } from '@/utils/date';

function StatRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {sub && <p className="text-xs text-slate-400">{sub}</p>}
      </div>
      <p className="text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { expenses, isLoaded, monthlySummaries, categorySummaries, stats } = useExpenses();

  const currentMonthKey = getMonthKey(new Date().toISOString().split('T')[0]);
  const lastMonthKey = getMonthKey(new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]);

  const currentMonthTotal = useMemo(() =>
    expenses.filter(e => getMonthKey(e.date) === currentMonthKey).reduce((s, e) => s + e.amount, 0),
  [expenses, currentMonthKey]);

  const lastMonthTotal = useMemo(() =>
    expenses.filter(e => getMonthKey(e.date) === lastMonthKey).reduce((s, e) => s + e.amount, 0),
  [expenses, lastMonthKey]);

  const monthOverMonth = lastMonthTotal > 0
    ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
    : null;

  const highestDay = useMemo(() => {
    if (!expenses.length) return null;
    const byDay = new Map<string, number>();
    expenses.forEach(e => byDay.set(e.date, (byDay.get(e.date) ?? 0) + e.amount));
    const entries = Array.from(byDay.entries()).sort((a, b) => b[1] - a[1]);
    const [date, amount] = entries[0] ?? [];
    return date ? { date, amount } : null;
  }, [expenses]);

  const avgMonthly = monthlySummaries.length > 0
    ? monthlySummaries.reduce((s, m) => s + m.total, 0) / monthlySummaries.length
    : 0;

  if (!isLoaded) {
    return (
      <div className="p-4 lg:p-8 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-72 bg-gray-100 rounded-2xl" />
            <div className="h-72 bg-gray-100 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Deep dive into your spending patterns</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">This Month</p>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(currentMonthTotal)}</p>
          {monthOverMonth !== null && (
            <p className={`text-xs mt-1 font-medium ${monthOverMonth > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
              {monthOverMonth > 0 ? '▲' : '▼'} {Math.abs(monthOverMonth).toFixed(0)}% vs last month
            </p>
          )}
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">Last Month</p>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(lastMonthTotal)}</p>
          <p className="text-xs text-slate-400 mt-1">Previous period</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">Avg Monthly</p>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(avgMonthly)}</p>
          <p className="text-xs text-slate-400 mt-1">Over {monthlySummaries.length} months</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">Highest Day</p>
          <p className="text-xl font-bold text-slate-900">{highestDay ? formatCurrency(highestDay.amount) : '—'}</p>
          {highestDay && (
            <p className="text-xs text-slate-400 mt-1">
              {new Date(highestDay.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Monthly Spending Trend</h2>
          <MonthlyChart data={monthlySummaries} />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Spending by Category</h2>
          <CategoryBreakdown data={categorySummaries} />
        </div>
      </div>

      {/* Category ranking */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Category Rankings</h2>
        {categorySummaries.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-8">No data yet. Add some expenses to see insights.</p>
        ) : (
          <div className="space-y-3">
            {categorySummaries.map((cat, idx) => (
              <div key={cat.category} className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-400 w-5">#{idx + 1}</span>
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-xl">
                  {getCategoryEmoji(cat.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-700">{cat.category}</span>
                    <span className="text-sm font-bold text-slate-900">{formatCurrency(cat.total)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${cat.percentage}%`, backgroundColor: getCategoryColor(cat.category) }}
                      />
                    </div>
                    <span className="text-xs text-slate-400 w-9 text-right">{cat.percentage.toFixed(1)}%</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{cat.count} expense{cat.count !== 1 ? 's' : ''}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary stats */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-2">Summary Statistics</h2>
        <StatRow label="Total All-Time Spending" value={formatCurrency(stats.total)} />
        <StatRow label="Total Expenses" value={`${stats.count} transactions`} />
        <StatRow label="Average per Expense" value={stats.count > 0 ? formatCurrency(stats.avgPerExpense) : '—'} />
        <StatRow label="Average Monthly" value={formatCurrency(avgMonthly)} sub={`Based on ${monthlySummaries.length} months`} />
        {stats.topCategory && (
          <StatRow
            label="Top Category"
            value={`${getCategoryEmoji(stats.topCategory)} ${stats.topCategory}`}
            sub="Highest spending"
          />
        )}
      </div>
    </div>
  );
}
