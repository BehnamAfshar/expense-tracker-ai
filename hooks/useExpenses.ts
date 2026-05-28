'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, ExpenseFormData, FilterState, MonthlySummary, CategorySummary, Category, CATEGORIES } from '@/types/expense';
import { SAMPLE_EXPENSES } from '@/utils/sampleData';
import { getMonthKey, getMonthLabel, getCurrentMonthRange } from '@/utils/date';
import { getCategoryColor } from '@/utils/categories';

const STORAGE_KEY = 'expense-tracker-data-v1';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setExpenses(JSON.parse(stored));
      } else {
        setExpenses(SAMPLE_EXPENSES);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_EXPENSES));
      }
    } catch {
      setExpenses(SAMPLE_EXPENSES);
    }
    setIsLoaded(true);
  }, []);

  const persist = useCallback((next: Expense[]) => {
    setExpenses(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // localStorage may be full
    }
  }, []);

  const addExpense = useCallback((data: ExpenseFormData): Expense => {
    const expense: Expense = {
      id: generateId(),
      date: data.date,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      createdAt: new Date().toISOString(),
    };
    setExpenses(prev => {
      const next = [expense, ...prev];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses(prev => {
      const next = prev.map(e =>
        e.id === id
          ? { ...e, date: data.date, amount: parseFloat(data.amount), category: data.category, description: data.description.trim() }
          : e
      );
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => {
      const next = prev.filter(e => e.id !== id);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const clearAllExpenses = useCallback(() => {
    persist([]);
  }, [persist]);

  const currentMonth = getCurrentMonthRange();

  const stats = useMemo(() => {
    if (!expenses.length) return { total: 0, thisMonth: 0, count: 0, avgPerExpense: 0, topCategory: null as Category | null };
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const thisMonthExpenses = expenses.filter(e => e.date >= currentMonth.from && e.date <= currentMonth.to);
    const thisMonth = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const count = expenses.length;
    const avgPerExpense = total / count;

    const byCat = CATEGORIES.reduce((acc, cat) => {
      acc[cat] = expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
      return acc;
    }, {} as Record<Category, number>);
    const topCategory = (Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]?.[0] as Category) ?? null;

    return { total, thisMonth, count, avgPerExpense, topCategory };
  }, [expenses, currentMonth.from, currentMonth.to]);

  const monthlySummaries = useMemo((): MonthlySummary[] => {
    const map = new Map<string, number>();
    expenses.forEach(e => {
      const key = getMonthKey(e.date);
      map.set(key, (map.get(key) ?? 0) + e.amount);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([key, total]) => ({ month: getMonthLabel(key), total }));
  }, [expenses]);

  const categorySummaries = useMemo((): CategorySummary[] => {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    return CATEGORIES.map(cat => {
      const catExpenses = expenses.filter(e => e.category === cat);
      const catTotal = catExpenses.reduce((sum, e) => sum + e.amount, 0);
      return {
        category: cat,
        total: catTotal,
        count: catExpenses.length,
        percentage: total > 0 ? (catTotal / total) * 100 : 0,
      };
    }).filter(s => s.total > 0).sort((a, b) => b.total - a.total);
  }, [expenses]);

  const chartData = useMemo(() => categorySummaries.map(s => ({
    name: s.category,
    value: s.total,
    fill: getCategoryColor(s.category),
  })), [categorySummaries]);

  return {
    expenses,
    isLoaded,
    stats,
    monthlySummaries,
    categorySummaries,
    chartData,
    addExpense,
    updateExpense,
    deleteExpense,
    clearAllExpenses,
  };
}

export function useFilteredExpenses(expenses: Expense[], filter: FilterState) {
  return useMemo(() => {
    return expenses
      .filter(e => {
        if (filter.category !== 'All' && e.category !== filter.category) return false;
        if (filter.dateFrom && e.date < filter.dateFrom) return false;
        if (filter.dateTo && e.date > filter.dateTo) return false;
        if (filter.search) {
          const q = filter.search.toLowerCase();
          if (!e.description.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [expenses, filter]);
}
