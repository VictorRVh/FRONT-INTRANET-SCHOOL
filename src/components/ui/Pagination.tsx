import { Button } from './Button'
import type { Pagination as PaginationData } from '@/lib/types'

interface PaginationProps {
  pagination: PaginationData
  onPageChange: (page: number) => void
  loading?: boolean
}

export function Pagination({ pagination, onPageChange, loading = false }: PaginationProps) {
  const { currentPage, lastPage, total, from, to } = pagination

  if (total === 0) return null

  return (
    <div className="flex flex-col items-center justify-between gap-2 px-4 py-2 sm:flex-row">
      <p className="text-xs text-gray-600">
        Mostrando {from}–{to} de {total}
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-600">
          Página {currentPage} de {lastPage}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage <= 1 || loading}
            onClick={() => onPageChange(currentPage - 1)}
          >
            Anterior
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage >= lastPage || loading}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Siguiente
          </Button>
        </div>
      </div>
    </div>
  )
}
