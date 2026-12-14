import { stripSearchParams } from '@tanstack/react-router'
import { categories } from '@/data/products'
import type { Category } from '@/data/products'

export const defaults: { category: Category; full: boolean } = { category: 'all', full: false }
export const homeSearch = {
  validateSearch: (search: Record<string, unknown>) => ({
    category: categories.find(category => category.id === search.category)?.id ?? defaults.category,
    full: search.full === true || search.full === 'true',
  }),
  search: { middlewares: [stripSearchParams<typeof defaults>(defaults)] },
}
