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
        <tr key={rowIndex}>
          {Array.from({ length: columns }, (_, cellIndex) => (
            <td key={cellIndex} className="px-4 py-1">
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
    <div className="overflow-x-auto rounded-lg border border-black/5 bg-white">
      <table className="w-full min-w-[640px] text-left text-[14px] leading-5">
        <thead>
          <tr className="bg-zinc-50">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="px-4 py-1.5 text-[12px] leading-4 font-semibold text-zinc-500"
              >
                {column.label}
              </th>
            ))}
            {rowActions && (
              <th
                scope="col"
                className="px-4 py-1.5 text-right text-[12px] leading-4 font-semibold text-zinc-500"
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
              <tr key={rowKey(row)} className="border-t border-zinc-100 transition-colors hover:bg-zinc-50">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-1 text-zinc-700">
                    {column.render ? column.render(row) : String(row[column.key as keyof T] ?? '')}
                  </td>
                ))}
                {rowActions && (
                  <td className="px-4 py-1">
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
        <div className="flex items-center justify-center gap-2 border-t border-zinc-100 py-2">
          <Spinner />
        </div>
      )}
    </div>
  )
}
