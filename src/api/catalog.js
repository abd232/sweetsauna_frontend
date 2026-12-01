/*
 * catalog.js — everything the shop reads from the backend.
 *
 * Each "use..." function is a React hook built on TanStack Query.
 * TanStack Query handles loading/error states and caches results,
 * so going back to a page you already visited is instant.
 *
 * Usage inside a component:
 *   const { data, isLoading, isError } = useProducts({ page: 1 })
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiGet } from './client'

/*
 * Product shape returned by the backend (ProductCardDto):
 *   { id, name, arabicName, price, imageUrl }
 * Discounts are not sent yet; the ProductCard is ready for them
 * (see components/ProductCard.jsx).
 */

/**
 * Store listing — GET /api/products
 * filters: { search, categoryId, minPrice, maxPrice, tagIds: [], sort, page }
 * sort is "" (default), "newest", "low_to_high" or "high_to_low".
 * Returns { items, page, pageSize, totalCount, totalPages } (9 products per page).
 */
export function useProducts(filters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => apiGet('/api/products', filters),
    // Keep showing the old page while the next one loads (no flashing).
    placeholderData: keepPreviousData,
  })
}

/** Category options for the store filter — GET /api/categories */
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => apiGet('/api/categories'),
    staleTime: 10 * 60 * 1000, // categories rarely change: reuse for 10 minutes
  })
}

/** Tag options for the store filter — GET /api/tags */
export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: () => apiGet('/api/tags'),
    staleTime: 10 * 60 * 1000,
  })
}

/** Home page product rows, ordered by priority — GET /api/special-menus */
export function useSpecialMenus() {
  return useQuery({
    queryKey: ['special-menus'],
    queryFn: () => apiGet('/api/special-menus'),
  })
}
