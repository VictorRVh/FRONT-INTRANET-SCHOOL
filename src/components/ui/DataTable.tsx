import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'
import { Spinner } from './Spinner'

export interface DataTableColumn<T> {
  key: string
  label: string
  render?: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  rowActions?: (row: T) => ReactNode
  actionsLabel?: string
}

function SkeletonRows({ columns }: { columns: number }) {
  return (
    <>
      {Array.from({ length: 5 }, (_, rowIndex) => (
        <tr key={rowIndex} className="border-t border-zinc-200">
          {Array.from({ length: columns }, (_, cellIndex) => (
            <td key={cellIndex} className="px-3 py-2">
              <span className="block h-3.5 w-24 animate-pulse bg-zinc-100" />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyTitle = 'Sin resultados',
  emptyDescription = 'Todavía no hay registros que mostrar.',
  rowActions,
  actionsLabel = 'Acciones',
}: DataTableProps<T>) {
  const columnCount = columns.length + (rowActions ? 1 : 0)

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="px-3 py-2 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase"
              >
                {column.label}
              </th>
            ))}
            {rowActions && (
              <th
                scope="col"
                className="px-3 py-2 text-right text-[11px] font-semibold tracking-wide text-zinc-500 uppercase"
              >
                {actionsLabel}
              </th>
            )}
          </tr>
        </thead>
        <tbody className={loading && rows.length > 0 ? 'opacity-60 transition-opacity' : undefined}>
          {loading && rows.length === 0 ? (
            <SkeletonRows columns={columnCount} />
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columnCount}>
                <EmptyState title={emptyTitle} description={emptyDescription} />
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="border-t border-zinc-200 hover:bg-zinc-50">
                {columns.map((column) => (
                  <td key={column.key} className="px-3 py-2 text-zinc-700">
                    {column.render ? column.render(row) : String(row[column.key as keyof T] ?? '')}
                  </td>
                ))}
                {rowActions && (
                  <td className="px-3 py-2">
                    <div className="flex flex-nowrap items-center justify-end gap-0.5">
                      {rowActions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {loading && rows.length > 0 && (
        <div className="flex items-center justify-center gap-2 border-t border-zinc-200 py-2">
          <Spinner />
        </div>
      )}
    </div>
  )
}
