import { Category } from '@/types/expense';

export const CATEGORY_CONFIG: Record<Category, { color: string; bg: string; light: string; emoji: string }> = {
  Food: { color: '#f97316', bg: 'bg-orange-500', light: 'bg-orange-100 text-orange-700', emoji: '🍔' },
  Transportation: { color: '#3b82f6', bg: 'bg-blue-500', light: 'bg-blue-100 text-blue-700', emoji: '🚗' },
  Entertainment: { color: '#a855f7', bg: 'bg-purple-500', light: 'bg-purple-100 text-purple-700', emoji: '🎬' },
  Shopping: { color: '#ec4899', bg: 'bg-pink-500', light: 'bg-pink-100 text-pink-700', emoji: '🛍️' },
  Bills: { color: '#ef4444', bg: 'bg-red-500', light: 'bg-red-100 text-red-700', emoji: '📄' },
  Other: { color: '#6b7280', bg: 'bg-gray-500', light: 'bg-gray-100 text-gray-700', emoji: '📦' },
};

export function getCategoryColor(category: Category): string {
  return CATEGORY_CONFIG[category]?.color ?? '#6b7280';
}

export function getCategoryBadge(category: Category): string {
  return CATEGORY_CONFIG[category]?.light ?? 'bg-gray-100 text-gray-700';
}

export function getCategoryEmoji(category: Category): string {
  return CATEGORY_CONFIG[category]?.emoji ?? '📦';
}
