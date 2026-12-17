import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { ListError } from '@/features/shared/ListError'
import { useList } from '@/features/shared/useList'
import { formatDateTime } from '@/lib/format'
import { notificacionesApi } from '@/features/shared/api'
import type { NotificacionCompleta } from '@/features/shared/api'

export function NotificacionesPage() {
  const queryClient = useQueryClient()

  const list = useList<NotificacionCompleta>({
    queryKey: 'notificaciones-mias',
    fetcher: (query) => {
      const soloNoLeidas = query.fields.find((field) => field.field === 'solo_no_leidas')
      return notificacionesApi.misNotificaciones({
        perPage: query.perPage,
        page: query.page,
        soloNoLeidas: Boolean(soloNoLeidas?.value),
      })
    },
    perPage: 12,
  })

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['notificaciones'] })
  }

  const marcarLeida = useMutation({
    mutationFn: (id: number) => notificacionesApi.marcarLeida(id),
    onSuccess: invalidate,
  })

  const marcarTodas = useMutation({
    mutationFn: () => notificacionesApi.marcarTodasLeidas(),
    onSuccess: invalidate,
  })

  const columns: DataTableColumn<NotificacionCompleta>[] = [
    {
      key: 'titulo',
      label: 'Título',
      render: (row) => <span className="font-medium text-gray-900">{row.titulo}</span>,
    },
    {
      key: 'mensaje',
      label: 'Mensaje',
      render: (row) => (
        <span className="line-clamp-1 whitespace-normal text-gray-600" title={row.mensaje ?? undefined}>
          {row.mensaje ?? '—'}
        </span>
      ),
    },
    { key: 'tipo', label: 'Tipo', render: (row) => <Badge>{row.tipo ?? '—'}</Badge> },
    {
      key: 'leida',
      label: 'Estado',
      render: (row) => (row.leida ? <Badge>Leída</Badge> : <Badge tone="solid">Sin leer</Badge>),
    },
    {
      key: 'fecha_creacion',
      label: 'Fecha',
      render: (row) => <span className="text-gray-600">{formatDateTime(row.fecha_creacion)}</span>,
    },
  ]

  const soloNoLeidas = Boolean(
    list.query.fields.find((field) => field.field === 'solo_no_leidas')?.value,
  )

  return (
    <div>
      <PageHeader
        title="Notificaciones"
        action={
          <Button
            variant="secondary"
            onClick={() => marcarTodas.mutate()}
            disabled={marcarTodas.isPending}
          >
            <Check size={16} />
            Marcar todas
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <Select
          label="Lectura"
          labelHidden
          options={[
            { value: '', label: 'Todas' },
            { value: '1', label: 'Sin leer' },
          ]}
          value={soloNoLeidas ? '1' : ''}
          onChange={(event) =>
            list.updateFilter('solo_no_leidas', event.target.value === '1' ? 1 : null)
          }
        />
      </div>

      <div className="overflow-hidden rounded-lg bg-white">
        {list.error ? (
          <ListError error={list.error} onRetry={() => void list.refetch()} />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={list.rows}
              rowKey={(row) => row.id}
              loading={list.isLoading}
              emptyTitle="Sin notificaciones"
              emptyDescription="No tienes notificaciones con estos filtros."
              rowActions={(row) =>
                row.leida ? null : (
                  <ActionButton label="Marcar como leída" onClick={() => marcarLeida.mutate(row.id)}>
                    <Check size={16} />
                  </ActionButton>
                )
              }
            />
            {list.pagination && (
              <Pagination
                pagination={list.pagination}
                onPageChange={list.setPage}
                loading={list.isFetching}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}

