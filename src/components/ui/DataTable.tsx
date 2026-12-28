import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'
import { Spinner } from './Spinner'

export interface DataTableColumn<T> {
  key: string
  label: string
  render?: (row: T, index: number) => ReactNode
  /** Cifras comparables: alineación derecha y números tabulares. */
  numeric?: boolean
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
  /** Ancho mínimo de la tabla; útil para modales compactos. */
  minWidthClassName?: string
}

function SkeletonRows({ columns }: { columns: number }) {
  return (
    <>
      {Array.from({ length: 5 }, (_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columns }, (_, cellIndex) => (
            <td key={cellIndex} className="px-4 py-2">
              <span className="block h-4 w-24 animate-pulse bg-gray-100" />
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
  minWidthClassName = 'min-w-[640px]',
}: DataTableProps<T>) {
  const columnCount = columns.length + (rowActions ? 1 : 0)

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
      <table className={`w-full ${minWidthClassName} text-left text-[12px] leading-4`}>
        <thead>
          <tr className="bg-gray-50">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`whitespace-nowrap px-4 py-2 text-[12px] leading-4 font-semibold text-gray-600 ${
                  column.numeric ? 'text-right tabular-nums' : ''
                }`}
              >
                {column.label}
              </th>
            ))}
            {rowActions && (
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-2 text-right text-[12px] leading-4 font-semibold text-gray-600"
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
            rows.map((row, rowIndex) => (
              <tr key={rowKey(row)} className="border-t border-gray-100 transition-colors hover:bg-gray-50">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    title={column.render ? undefined : String(row[column.key as keyof T] ?? '')}
                    className={`max-w-[36ch] overflow-hidden text-ellipsis whitespace-nowrap px-4 py-2 text-gray-700 ${
                      column.numeric ? 'text-right tabular-nums' : ''
                    }`}
                  >
                    {column.render ? column.render(row, rowIndex) : String(row[column.key as keyof T] ?? '')}
                  </td>
                ))}
                {rowActions && (
                  <td className="px-4 py-2">
                    <div className="flex flex-nowrap items-center justify-end gap-2">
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
        <div className="flex items-center justify-center gap-2 border-t border-gray-100 py-2">
          <Spinner />
        </div>
      )}
    </div>
  )
}
