'use client';

import { useState, useEffect, useRef } from 'react';
import { CATEGORIES, Category, Expense, ExpenseFormData } from '@/types/expense';
import { getTodayString } from '@/utils/date';
import { getCategoryEmoji } from '@/utils/categories';

interface ExpenseFormProps {
  initialData?: Expense;
  onSubmit: (data: ExpenseFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const defaultForm = (): ExpenseFormData => ({
  date: getTodayString(),
  amount: '',
  category: 'Food',
  description: '',
});

interface FormErrors {
  date?: string;
  amount?: string;
  description?: string;
}

export default function ExpenseForm({ initialData, onSubmit, onCancel, isSubmitting }: ExpenseFormProps) {
  const [form, setForm] = useState<ExpenseFormData>(defaultForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [suggestedCategory, setSuggestedCategory] = useState<Category | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        date: initialData.date,
        amount: initialData.amount.toFixed(2),
        category: initialData.category,
        description: initialData.description,
      });
    } else {
      setForm(defaultForm());
    }
    setErrors({});
    setTouched({});
    setSuggestedCategory(null);
  }, [initialData]);

  function fetchSuggestion(description: string) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (description.trim().length < 3) {
      setSuggestedCategory(null);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setIsSuggesting(true);
      try {
        const res = await fetch('/api/categorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description }),
        });
        if (res.ok) {
          const { category } = await res.json();
          setSuggestedCategory(category as Category);
        }
      } catch {
        // silently ignore suggestion failures
      } finally {
        setIsSuggesting(false);
      }
    }, 600);
  }

  function validate(f: ExpenseFormData): FormErrors {
    const errs: FormErrors = {};
    if (!f.date) errs.date = 'Date is required';
    const amt = parseFloat(f.amount);
    if (!f.amount || isNaN(amt)) errs.amount = 'Enter a valid amount';
    else if (amt <= 0) errs.amount = 'Amount must be greater than 0';
    else if (amt > 1_000_000) errs.amount = 'Amount seems too large';
    if (!f.description.trim()) errs.description = 'Description is required';
    else if (f.description.trim().length > 100) errs.description = 'Keep it under 100 characters';
    return errs;
  }

  function handleChange(field: keyof ExpenseFormData, value: string) {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field]) {
      setErrors(validate(next));
    }
    if (field === 'description') {
      fetchSuggestion(value);
    }
  }

  function handleBlur(field: string) {
    setTouched(t => ({ ...t, [field]: true }));
    setErrors(validate(form));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allTouched = Object.fromEntries(Object.keys(form).map(k => [k, true]));
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      onSubmit(form);
    }
  }

  const inputClass = (field: keyof FormErrors) =>
    `w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-colors ${
      errors[field] && touched[field]
        ? 'border-red-300 focus:ring-red-200 bg-red-50'
        : 'border-gray-200 focus:ring-indigo-200 focus:border-indigo-400 bg-white'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Date */}
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
          <input
            type="date"
            value={form.date}
            max={getTodayString()}
            onChange={e => handleChange('date', e.target.value)}
            onBlur={() => handleBlur('date')}
            className={inputClass('date')}
          />
          {errors.date && touched.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
        </div>

        {/* Amount */}
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount (USD)</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">$</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => handleChange('amount', e.target.value)}
              onBlur={() => handleBlur('amount')}
              className={`${inputClass('amount')} pl-8`}
            />
          </div>
          {errors.amount && touched.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
        </div>
      </div>

      {/* Category */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-slate-700">Category</label>
          {isSuggesting && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <span className="inline-block w-3 h-3 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
              Suggesting…
            </span>
          )}
          {!isSuggesting && suggestedCategory && suggestedCategory !== form.category && (
            <button
              type="button"
              onClick={() => handleChange('category', suggestedCategory)}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 transition-colors"
            >
              <span>✦ AI suggests</span>
              <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-md">
                {getCategoryEmoji(suggestedCategory)} {suggestedCategory}
              </span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => handleChange('category', cat)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                form.category === cat
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                  : suggestedCategory === cat && cat !== form.category
                  ? 'border-indigo-200 bg-indigo-50/50 text-gray-600 hover:bg-gray-50'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{getCategoryEmoji(cat as Category)}</span>
              <span className="truncate">{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
        <input
          type="text"
          placeholder="What did you spend on?"
          value={form.description}
          onChange={e => handleChange('description', e.target.value)}
          onBlur={() => handleBlur('description')}
          className={inputClass('description')}
          maxLength={100}
        />
        <div className="flex justify-between mt-1">
          {errors.description && touched.description
            ? <p className="text-xs text-red-500">{errors.description}</p>
            : <span />}
          <p className="text-xs text-gray-400 ml-auto">{form.description.length}/100</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 px-4 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
