'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PlusCircle, Download, Trash2 } from 'lucide-react';
import { useExpenses, useFilteredExpenses } from '@/hooks/useExpenses';
import ExpenseList from '@/components/ExpenseList';
import FilterBar from '@/components/FilterBar';
import ExpenseForm from '@/components/ExpenseForm';
import Modal from '@/components/Modal';
import { ToastContainer, useToast } from '@/components/Toast';
import { Expense, ExpenseFormData, FilterState } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { exportToCSV } from '@/utils/export';

const defaultFilter: FilterState = {
  search: '',
  category: 'All',
  dateFrom: '',
  dateTo: '',
};

function ExpensesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense, clearAllExpenses } = useExpenses();
  const [filter, setFilter] = useState<FilterState>(defaultFilter);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  const filtered = useFilteredExpenses(expenses, filter);
  const filteredTotal = filtered.reduce((sum, e) => sum + e.amount, 0);

  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setShowForm(true);
      router.replace('/expenses');
    }
  }, [searchParams, router]);

  function handleAdd(data: ExpenseFormData) {
    addExpense(data);
    setShowForm(false);
    addToast('Expense added!');
  }

  function handleUpdate(data: ExpenseFormData) {
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
      setEditingExpense(null);
      addToast('Expense updated!');
    }
  }

  function handleDelete(id: string) {
    deleteExpense(id);
    addToast('Expense deleted.', 'error');
  }

  function handleExport() {
    exportToCSV(filtered, 'my-expenses');
    addToast(`Exported ${filtered.length} expense${filtered.length !== 1 ? 's' : ''} to CSV`);
  }

  function handleClearAll() {
    if (showClearConfirm) {
      clearAllExpenses();
      setShowClearConfirm(false);
      addToast('All expenses cleared.', 'error');
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 4000);
    }
  }

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Expenses</h1>
          <p className="text-slate-500 text-sm mt-1">
            {expenses.length} total · {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))} spent
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 py-2 px-3 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl text-sm font-medium transition-colors"
            title="Export to CSV"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 py-2 px-3 lg:px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            <PlusCircle size={15} />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <FilterBar filter={filter} onChange={setFilter} resultCount={filtered.length} />

      {/* Filtered total */}
      {(filter.category !== 'All' || filter.dateFrom || filter.dateTo || filter.search) && filtered.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-indigo-700">Filtered results</span>
          <span className="text-sm font-bold text-indigo-800">{formatCurrency(filteredTotal)}</span>
        </div>
      )}

      {/* Expense list */}
      <ExpenseList
        expenses={filtered}
        onEdit={expense => setEditingExpense(expense)}
        onDelete={handleDelete}
        isLoaded={isLoaded}
      />

      {/* Danger zone */}
      {expenses.length > 0 && (
        <div className="border border-red-100 rounded-2xl p-4">
          <p className="text-xs text-red-400 font-medium mb-2">Danger Zone</p>
          <button
            onClick={handleClearAll}
            className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl transition-colors ${
              showClearConfirm
                ? 'bg-red-600 text-white'
                : 'text-red-500 hover:bg-red-50'
            }`}
          >
            <Trash2 size={14} />
            {showClearConfirm ? 'Click again to confirm — this cannot be undone' : 'Clear all expenses'}
          </button>
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Expense">
        <ExpenseForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editingExpense} onClose={() => setEditingExpense(null)} title="Edit Expense">
        <ExpenseForm
          initialData={editingExpense ?? undefined}
          onSubmit={handleUpdate}
          onCancel={() => setEditingExpense(null)}
        />
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400 text-sm">Loading...</div>}>
      <ExpensesContent />
    </Suspense>
  );
}
