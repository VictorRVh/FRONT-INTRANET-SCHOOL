import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { SignOut } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { DebouncedSearch } from '@/features/shared/DebouncedSearch'
import { ListError } from '@/features/shared/ListError'
import { useList } from '@/features/shared/useList'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { formatDateTime } from '@/lib/format'
import { sesionesApi } from '@/features/shared/api'
import type { SesionCompleta } from '@/features/shared/api'

export function SesionesPage() {
  const perms = useMenuPermissions('/sesion')
  const queryClient = useQueryClient()
  const [closing, setClosing] = useState<SesionCompleta | null>(null)

  const list = useList<SesionCompleta>({ queryKey: 'sesiones', fetcher: sesionesApi.list })

  const closeMutation = useMutation({
    mutationFn: (id: number) => sesionesApi.cerrar(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['sesiones'] })
      setClosing(null)
    },
  })

  const columns: DataTableColumn<SesionCompleta>[] = [
    { key: 'id', label: 'ID' },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (row) =>
        row.usuario ? (
          <div className="flex flex-col">
            <span className="font-medium text-gray-900">
              {row.usuario.nombres} {row.usuario.apellidos}
            </span>
            <span className="text-xs text-gray-600">{row.usuario.email}</span>
          </div>
        ) : (
          '—'
        ),
    },
    {
      key: 'ip_address',
      label: 'IP',
      render: (row) => <span className="text-gray-600">{row.ip_address ?? '—'}</span>,
    },
    {
      key: 'fecha_inicio',
      label: 'Inicio',
      render: (row) => <span className="text-gray-600">{formatDateTime(row.fecha_inicio)}</span>,
    },
    {
      key: 'fecha_expiracion',
      label: 'Expiración',
      render: (row) => <span className="text-gray-600">{formatDateTime(row.fecha_expiracion)}</span>,
    },
    {
      key: 'activa',
      label: 'Estado',
      render: (row) => (row.activa ? <Badge tone="solid">Activa</Badge> : <Badge>Cerrada</Badge>),
    },
  ]

  return (
    <div>
      <PageHeader title="Sesiones" />

      <div className="mb-4">
        <DebouncedSearch placeholder="Buscar por IP…" onSearch={(value) => list.updateFilter('ip_address', value || null)} />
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
              emptyTitle="Sin sesiones"
              emptyDescription="No hay sesiones registradas."
              rowActions={
                perms?.editar
                  ? (row) =>
                      row.activa ? (
                        <ActionButton label="Cerrar sesión" onClick={() => setClosing(row)}>
                          <SignOut size={16} />
                        </ActionButton>
                      ) : null
                  : undefined
              }
            />
            {list.pagination && (
              <Pagination pagination={list.pagination} onPageChange={list.setPage} loading={list.isFetching} />
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={closing !== null}
        title="Cerrar sesión"
        message={`Se cerrará la sesión de "${closing?.usuario ? `${closing.usuario.nombres} ${closing.usuario.apellidos}` : `#${closing?.id}`}". El usuario deberá iniciar sesión de nuevo.`}
        confirmLabel="Cerrar sesión"
        loading={closeMutation.isPending}
        error={closeMutation.error}
        onConfirm={() => {
          if (closing) closeMutation.mutate(closing.id)
        }}
        onCancel={() => {
          closeMutation.reset()
          setClosing(null)
        }}
      />
    </div>
  )
}

