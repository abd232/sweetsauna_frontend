/*
 * useStoreFilters.js — reads and writes the store filters in the page URL.
 *
 * Example URL: /store?search=حزام&categoryId=2&minPrice=50&tagIds=1&tagIds=3&sort=newest&page=2
 *
 * Keeping filters in the URL means:
 *   - the browser Back button undoes a filter change
 *   - refreshing the page keeps your filters
 *   - you can send someone a link to a filtered view
 */
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

export const SORT_OPTIONS = [
  { value: '', label: 'الافتراضي' },
  { value: 'newest', label: 'الأحدث' },
  { value: 'low_to_high', label: 'السعر: الأقل أولاً' },
  { value: 'high_to_low', label: 'السعر: الأعلى أولاً' },
]

export function useStoreFilters() {
  const [params, setParams] = useSearchParams()

  // Turn the URL into a filters object (the same shape the backend expects).
  const filters = useMemo(
    () => ({
      search: params.get('search') ?? '',
      categoryId: params.get('categoryId') ?? '',
      minPrice: params.get('minPrice') ?? '',
      maxPrice: params.get('maxPrice') ?? '',
      tagIds: params.getAll('tagIds'),
      sort: params.get('sort') ?? '',
      page: Number(params.get('page')) || 1,
    }),
    [params],
  )

  /**
   * Change some filters, e.g. updateFilters({ sort: 'newest' }).
   * Any change other than the page number goes back to page 1.
   */
  const updateFilters = useCallback(
    (changes) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            next.delete(key)
            if (Array.isArray(value)) value.forEach((v) => next.append(key, v))
            else if (value !== '' && value != null) next.set(key, value)
          }
          if (!('page' in changes)) next.delete('page')
          if (next.get('page') === '1') next.delete('page')
          return next
        },
        { replace: 'search' in changes }, // typing in search shouldn't fill the Back history
      )
    },
    [setParams],
  )

  const clearFilters = useCallback(() => setParams({}), [setParams])

  // How many filters are active (shown on the phone "Filter" button).
  const activeCount =
    (filters.search ? 1 : 0) +
    (filters.categoryId ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    filters.tagIds.length

  return { filters, updateFilters, clearFilters, activeCount }
}
