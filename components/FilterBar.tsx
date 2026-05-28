'use client';

import { Search, X, SlidersHorizontal } from 'lucide-react';
import { FilterState, CATEGORIES } from '@/types/expense';
import { getCategoryEmoji } from '@/utils/categories';
import { Category } from '@/types/expense';

interface FilterBarProps {
  filter: FilterState;
  onChange: (filter: FilterState) => void;
  resultCount: number;
}

export default function FilterBar({ filter, onChange, resultCount }: FilterBarProps) {
  const hasActiveFilters = filter.category !== 'All' || filter.dateFrom || filter.dateTo || filter.search;

  function reset() {
    onChange({ search: '', category: 'All', dateFrom: '', dateTo: '' });
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
      <div className="flex items-center gap-2">
        <SlidersHorizontal size={16} className="text-gray-400" />
        <span className="text-sm font-medium text-slate-700">Filters</span>
        <span className="ml-auto text-xs text-slate-500">{resultCount} result{resultCount !== 1 ? 's' : ''}</span>
        {hasActiveFilters && (
          <button
            onClick={reset}
            className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search expenses..."
          value={filter.search}
          onChange={e => onChange({ ...filter, search: e.target.value })}
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 bg-gray-50"
        />
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onChange({ ...filter, category: 'All' })}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            filter.category === 'All'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => onChange({ ...filter, category: filter.category === cat ? 'All' : cat as Category })}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
              filter.category === cat
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>{getCategoryEmoji(cat as Category)}</span>
            {cat}
          </button>
        ))}
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">From</label>
          <input
            type="date"
            value={filter.dateFrom}
            onChange={e => onChange({ ...filter, dateFrom: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-gray-50"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">To</label>
          <input
            type="date"
            value={filter.dateTo}
            onChange={e => onChange({ ...filter, dateTo: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-gray-50"
          />
        </div>
      </div>
    </div>
  );
}
