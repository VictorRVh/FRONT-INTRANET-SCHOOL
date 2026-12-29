import { useQueries } from '@tanstack/react-query'
import type { SelectOption } from '@/components/ui/Select'
import { fetchAll } from '../shared/api'
import { getNestedValue } from './types'
import type { SelectSource } from './types'

interface UseSelectOptionsResult {
  options: Record<string, SelectOption[]>
  loading: boolean
  error: unknown
}

export function useSelectOptions(sources: Record<string, SelectSource> | undefined): UseSelectOptionsResult {
  const entries = Object.entries(sources ?? {})

  const results = useQueries({
    queries: entries.map(([, source]) => ({
      queryKey: ['select-source', source.resource, source.sort ?? 'id', JSON.stringify(source.fields ?? [])],
      queryFn: () =>
        fetchAll<Record<string, unknown>>(source.resource, {
          sort: source.sort,
          fields: source.fields,
        }),
      staleTime: 60_000,
      enabled: entries.length > 0,
    })),
  })

  const options: Record<string, SelectOption[]> = {}
  entries.forEach(([key, source], index) => {
    const query = results[index]
    const labelFields = Array.isArray(source.labelField) ? source.labelField : [source.labelField]
    options[key] = (query.data?.data ?? []).map((row) => {
      const label = labelFields
        .map((field) => {
          const value = field.includes('.') ? getNestedValue(row, field) : row[field]
          return String(value ?? '')
        })
        .filter(Boolean)
        .join(' ')
      const rawValue = source.valueField
        ? source.valueField.includes('.')
          ? getNestedValue(row, source.valueField)
          : row[source.valueField]
        : row.id
      const optionValue = String(rawValue ?? '')
      return { value: optionValue, label: label || optionValue, meta: row }
    })
  })

  return {
    options,
    loading: entries.length > 0 && results.some((query) => query.isLoading),
    error: results.find((query) => query.isError)?.error,
  }
}
