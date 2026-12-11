import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import type { Paginated } from '@/lib/types'

export type ListDirection = 'asc' | 'desc'

export interface ListFilter {
  field: string
  value: string | number | boolean
}

export interface ListQuery {
  perPage: number
  page: number
  sort: string
  direction: ListDirection
  fields: ListFilter[]
}

interface UseListOptions<T> {
  queryKey: string
  fetcher: (query: ListQuery) => Promise<Paginated<T>>
  initialSort?: string
  initialDirection?: ListDirection
  perPage?: number
  /** Filtros aplicados desde el primer render. */
  initialFields?: ListFilter[]
}

export function useList<T>({
  queryKey,
  fetcher,
  initialSort = 'id',
  initialDirection = 'desc',
  perPage = 12,
  initialFields = [],
}: UseListOptions<T>) {
  const [query, setQuery] = useState<ListQuery>({
    perPage,
    page: 1,
    sort: initialSort,
    direction: initialDirection,
    fields: initialFields,
  })

  const result = useQuery({
    queryKey: [queryKey, query],
    queryFn: () => fetcher(query),
    placeholderData: keepPreviousData,
  })

  const setFilters = useCallback((fields: ListFilter[]) => {
    setQuery((prev) => {
      if (prev.fields.length === fields.length && prev.fields.every((f, i) => f.field === fields[i].field && f.value === fields[i].value)) {
        return prev
      }
      return { ...prev, fields, page: 1 }
    })
  }, [])

  const updateFilter = useCallback((field: string, value: string | number | boolean | null) => {
    setQuery((prev) => {
      const rest = prev.fields.filter((f) => f.field !== field)
      const next =
        value === null || value === ''
          ? rest
          : [...rest, { field, value }]
      if (next.length === prev.fields.length && next.every((f, i) => f.field === prev.fields[i].field && f.value === prev.fields[i].value)) {
        return prev
      }
      return { ...prev, fields: next, page: 1 }
    })
  }, [])

  const setPage = useCallback((page: number) => {
    setQuery((prev) => (prev.page === page ? prev : { ...prev, page }))
  }, [])

  const setSort = useCallback((sort: string, direction: ListDirection) => {
    setQuery((prev) =>
      prev.sort === sort && prev.direction === direction ? prev : { ...prev, sort, direction, page: 1 },
    )
  }, [])

  return {
    rows: result.data?.data ?? [],
    pagination: result.data?.pagination,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    error: result.error,
    refetch: result.refetch,
    setFilters,
    updateFilter,
    setPage,
    setSort,
    query,
  }
}
