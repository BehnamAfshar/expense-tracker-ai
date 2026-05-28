'use client';

import { useState } from 'react';
import { Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import { getCategoryBadge, getCategoryEmoji } from '@/utils/categories';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  isLoaded: boolean;
}

export default function ExpenseList({ expenses, onEdit, onDelete, isLoaded }: ExpenseListProps) {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function handleDelete(id: string) {
    if (confirmDelete === id) {
      onDelete(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(prev => (prev === id ? null : prev)), 3000);
    }
  }

  if (!isLoaded) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-100 rounded w-1/3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
              <div className="h-5 bg-gray-100 rounded w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="text-lg font-semibold text-slate-700 mb-1">No expenses found</h3>
        <p className="text-slate-400 text-sm">Try adjusting your filters or add a new expense.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {expenses.map(expense => (
        <div
          key={expense.id}
          className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
        >
          {/* Main row */}
          <div className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-xl flex-shrink-0">
              {getCategoryEmoji(expense.category)}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{expense.description}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getCategoryBadge(expense.category)}`}>
                  {expense.category}
                </span>
                <span className="text-xs text-slate-400">{formatDate(expense.date)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-base font-bold text-slate-900">{formatCurrency(expense.amount)}</span>
              <button
                onClick={() => setExpandedId(expandedId === expense.id ? null : expense.id)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
              >
                {expandedId === expense.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>
          </div>

          {/* Expanded actions */}
          {expandedId === expense.id && (
            <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-between bg-gray-50 rounded-b-xl">
              <p className="text-xs text-slate-500">Added {new Date(expense.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => { onEdit(expense); setExpandedId(null); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  <Pencil size={12} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(expense.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    confirmDelete === expense.id
                      ? 'bg-red-600 text-white'
                      : 'text-red-500 bg-red-50 hover:bg-red-100'
                  }`}
                >
                  <Trash2 size={12} />
                  {confirmDelete === expense.id ? 'Confirm delete' : 'Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
