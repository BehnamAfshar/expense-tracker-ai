'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { useExpenses } from '@/hooks/useExpenses';
import SummaryCards from '@/components/SummaryCards';
import SpendingChart from '@/components/SpendingChart';
import MonthlyChart from '@/components/MonthlyChart';
import ExpenseList from '@/components/ExpenseList';
import ExpenseForm from '@/components/ExpenseForm';
import Modal from '@/components/Modal';
import { ToastContainer, useToast } from '@/components/Toast';
import { Expense, ExpenseFormData } from '@/types/expense';

export default function DashboardPage() {
  const { expenses, isLoaded, stats, monthlySummaries, categorySummaries, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  const recentExpenses = expenses.slice(0, 5);

  function handleAdd(data: ExpenseFormData) {
    addExpense(data);
    setShowForm(false);
    addToast('Expense added successfully!');
  }

  function handleEdit(expense: Expense) {
    setEditingExpense(expense);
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

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of your spending</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          <PlusCircle size={16} />
          <span className="hidden sm:inline">Add Expense</span>
        </button>
      </div>

      {/* Summary cards */}
      <SummaryCards
        total={stats.total}
        thisMonth={stats.thisMonth}
        count={stats.count}
        avgPerExpense={stats.avgPerExpense}
        topCategory={stats.topCategory}
      />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Spending by Category</h2>
          </div>
          <SpendingChart data={categorySummaries} />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Monthly Trend</h2>
            <Link href="/analytics" className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
              View more <ArrowRight size={12} />
            </Link>
          </div>
          <MonthlyChart data={monthlySummaries} />
        </div>
      </div>

      {/* Recent expenses */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-800">Recent Expenses</h2>
          <Link href="/expenses" className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        <ExpenseList
          expenses={recentExpenses}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isLoaded={isLoaded}
        />
      </div>

      {/* Add Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Expense">
        <ExpenseForm
          onSubmit={handleAdd}
          onCancel={() => setShowForm(false)}
        />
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
