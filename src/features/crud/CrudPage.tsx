import { useState } from 'react'
import type { ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye, Pencil, Plus, Trash } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { DebouncedSearch } from '@/features/shared/DebouncedSearch'
import { ListError } from '@/features/shared/ListError'
import { useList } from '@/features/shared/useList'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { deleteOne, fetchList } from '../shared/api'
import { CellValue } from './CellValue'
import { CrudDetailModal } from './CrudDetailModal'
import { CrudFormModal } from './CrudFormModal'
import type { CrudConfig } from './types'
import { useFeedbackStore } from '@/stores/feedback'
import { apiErrorMessage } from '@/lib/http'

interface CrudPageProps {
  config: CrudConfig
  rowAction?: (row: Record<string, unknown>) => ReactNode
  /** Posición de rowAction dentro de las acciones de la fila (por defecto al inicio). */
  rowActionPlacement?: 'start' | 'end'
  /** Elementos extras junto al botón "Nuevo" en el encabezado. */
  headerExtra?: ReactNode
  /** Formulario personalizado de alta/edición; reemplaza al CrudFormModal genérico. */
  renderForm?: (record: Record<string, unknown> | null, onClose: () => void) => ReactNode
}

export function CrudPage({
  config,
  rowAction,
  rowActionPlacement = 'start',
  headerExtra,
  renderForm,
}: CrudPageProps) {
  const perms = useMenuPermissions(config.ruta)
  const queryClient = useQueryClient()
  const showFeedback = useFeedbackStore((state) => state.show)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null)
  const [detailId, setDetailId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<Record<string, unknown> | null>(null)
  const initialFields = (config.filters ?? [])
    .filter((filter) => filter.defaultValue)
    .map((filter) => ({
      field: filter.field,
      value: filter.numeric ? Number(filter.defaultValue) : (filter.defaultValue as string),
    }))

  const [filterValues, setFilterValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (config.filters ?? [])
        .filter((filter) => filter.defaultValue)
        .map((filter) => [filter.field, filter.defaultValue as string]),
    ),
  )

  const list = useList<Record<string, unknown>>({
    queryKey: config.queryKey,
    fetcher: (query) =>
      fetchList<Record<string, unknown>>(config.resource, {
        ...query,
        fields: [
          ...Object.entries(config.fixedFields ?? {}).map(([field, value]) => ({ field, value })),
          ...query.fields,
        ],
      }),
    initialSort: config.initialSort,
    initialDirection: config.initialDirection,
    perPage: config.perPage,
    initialFields,
  })

  const removeMutation = useMutation({
    mutationFn: (id: number) => deleteOne(config.resource, id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [config.queryKey] })
      setDeleting(null)
      showFeedback('success', 'Registro eliminado.')
    },
    onError: (error) => {
      showFeedback('error', apiErrorMessage(error, 'No se pudo eliminar el registro.'))
    },
  })

  const filteredRows = config.rowFilter ? list.rows.filter(config.rowFilter) : list.rows
  const rows = config.transformRows ? config.transformRows(filteredRows) : filteredRows

  const columns: DataTableColumn<Record<string, unknown>>[] = config.columns.map((column) => ({
    key: column.key,
    label: column.label,
    render: (row) => <CellValue column={column} record={row} />,
  }))

  const firstColumn = config.columns[0]
  if (firstColumn) {
    const original = columns[0].render
    columns[0].render = (row, index) => (
      <span className="font-medium text-gray-900">{original?.(row, index)}</span>
    )
  }

  if (config.showRowNumber) {
    const inicio = (list.query.page - 1) * list.query.perPage
    columns.unshift({
      key: '__row_number',
      label: 'N.º',
      numeric: true,
      render: (_row, index) => (
        <span className="tabular-nums text-gray-600">{inicio + index + 1}</span>
      ),
    })
  }

  function labelOf(row: Record<string, unknown>): string {
    if (!firstColumn) return 'este registro'
    if (firstColumn.parts) {
      const joined = firstColumn.parts
        .map((part) => {
          const value = part.split('.').reduce<unknown>((acc, key) => {
            if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[key]
            return undefined
          }, row)
          return value == null ? '' : String(value)
        })
        .filter(Boolean)
        .join(' ')
      if (joined) return joined
    }
    const raw = firstColumn.path
      ? firstColumn.path.split('.').reduce<unknown>((acc, key) => {
          if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[key]
          return undefined
        }, row)
      : row[firstColumn.key]
    return String(raw ?? `#${row.id}`)
  }

  return (
    <div>
      <PageHeader
        title={config.title}
        action={
          <>
            {headerExtra}
            {config.searchField && (
              <DebouncedSearch
                placeholder={config.searchPlaceholder ?? 'Buscar…'}
                onSearch={(value) => {
                  const campo =
                    typeof config.searchField === 'function'
                      ? config.searchField(value)
                      : config.searchField
                  if (!campo) {
                    return
                  }
                  // La búsqueda puede cambiar de campo (DNI ↔ código): se
                  // reemplaza el filtro anterior en lugar de acumularlo.
                  const conocidos = new Set([
                    ...(config.filters ?? []).flatMap((filtro) => filtro.field ? [filtro.field] : []),
                    ...Object.keys(config.fixedFields ?? {}),
                  ])
                  const preservados = list.query.fields.filter(
                    (filtro) => conocidos.has(filtro.field) && filtro.field !== campo,
                  )
                  list.setFilters(value ? [...preservados, { field: campo, value }] : preservados)
                }}
              />
            )}
            {config.filters?.map((filter) => (
              <Select
                key={filter.field}
                label={filter.label}
                labelHidden
                containerClassName={filter.containerClassName ?? 'w-44'}
                options={filter.options}
                value={filterValues[filter.field] ?? ''}
                onChange={(event) => {
                  const value = event.target.value
                  setFilterValues((prev) => ({ ...prev, [filter.field]: value }))
                  list.updateFilter(
                    filter.field,
                    value === '' ? null : filter.numeric ? Number(value) : value,
                  )
                }}
              />
            ))}
            {perms?.crear && !config.hideCreate && (
              <Button
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus size={16} weight="bold" />
                Nuevo
              </Button>
            )}
          </>
        }
      />

      <div className="overflow-hidden rounded-lg bg-white">
        {list.error ? (
          <ListError error={list.error} onRetry={() => void list.refetch()} />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(row) => String(row.id)}
              loading={list.isLoading}
              emptyTitle={`Sin ${config.title.toLowerCase()}`}
              rowActions={(row) => (
                <>
                  {rowActionPlacement === 'start' && rowAction?.(row)}
                  <ActionButton label="Ver detalle" onClick={() => setDetailId(Number(row.id))}>
                    <Eye size={16} />
                  </ActionButton>
                  {perms?.editar && (
                    <ActionButton
                      label="Editar"
                      onClick={() => {
                        setEditing(row)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil size={16} />
                    </ActionButton>
                  )}
                  {perms?.eliminar && (
                    <ActionButton label="Eliminar" onClick={() => setDeleting(row)}>
                      <Trash size={16} />
                    </ActionButton>
                  )}
                  {rowActionPlacement === 'end' && rowAction?.(row)}
                </>
              )}
            />
            {list.pagination && (
              <Pagination pagination={list.pagination} onPageChange={list.setPage} loading={list.isFetching} />
            )}
          </>
        )}
      </div>

      {formOpen &&
        (renderForm ? (
          renderForm(editing, () => setFormOpen(false))
        ) : (
          <CrudFormModal config={config} record={editing} onClose={() => setFormOpen(false)} />
        ))}
      <CrudDetailModal config={config} recordId={detailId} onClose={() => setDetailId(null)} />

      <ConfirmDialog
        open={deleting !== null}
        title={`Eliminar — ${config.singular ?? config.title}`}
        message={`¿Seguro que quieres eliminar "${deleting ? labelOf(deleting) : ''}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={removeMutation.isPending}
        error={removeMutation.error}
        onConfirm={() => {
          if (deleting) removeMutation.mutate(Number(deleting.id))
        }}
        onCancel={() => {
          removeMutation.reset()
          setDeleting(null)
        }}
      />
    </div>
  )
}
