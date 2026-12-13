import type { ReactNode } from 'react'
import { LoadingBlock } from '@/components/ui/LoadingBlock'
import { ListError } from './ListError'

interface QueryLike {
  isLoading: boolean
  error: unknown
  refetch: () => unknown
}

interface QueryStateProps {
  queries: QueryLike[]
  children: ReactNode
}

/** Resuelve carga y error de una o varias consultas con un solo patrón visual. */
export function QueryState({ queries, children }: QueryStateProps) {
  if (queries.some((query) => query.isLoading)) return <LoadingBlock />

  const failed = queries.find((query) => query.error)
  if (!failed) return <>{children}</>

  return (
    <ListError
      error={failed.error}
      onRetry={() => {
        for (const query of queries) void query.refetch()
      }}
    />
  )
}
