import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye, Pencil, Plus, Trash } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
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
import { useRolesSelect } from '@/features/shared/useRolesSelect'
import { formatDateTime } from '@/lib/format'
import { UsuarioDetailModal } from './UsuarioDetailModal'
import { UsuarioFormModal } from './UsuarioFormModal'
import { usuariosApi } from '@/features/shared/api'
import type { UsuarioCompleto } from '@/features/shared/api'

export function UsuariosPage() {
  const perms = useMenuPermissions('/usuarios')
  const queryClient = useQueryClient()
  const rolesQuery = useRolesSelect()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<UsuarioCompleto | null>(null)
  const [detailId, setDetailId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<UsuarioCompleto | null>(null)

  const list = useList<UsuarioCompleto>({ queryKey: 'usuarios', fetcher: usuariosApi.list })

  const removeMutation = useMutation({
    mutationFn: (id: number) => usuariosApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      setDeleting(null)
    },
  })

  const rolOptions = [
    { value: '', label: 'Todos los roles' },
    ...(rolesQuery.data?.data.map((rol) => ({ value: String(rol.id), label: rol.nombre })) ?? []),
  ]

  const columns: DataTableColumn<UsuarioCompleto>[] = [
    {
      key: 'nombres',
      label: 'Nombre',
      render: (row) => (
        <span className="font-medium text-gray-900" title={`${row.nombres} ${row.apellidos}`}>
          {row.nombres} {row.apellidos}
        </span>
      ),
    },
    {
      key: 'dni',
      label: 'DNI',
      render: (row) => <span className="text-gray-600">{row.dni || '—'}</span>,
    },
    {
      key: 'email',
      label: 'Correo',
      render: (row) => (
        <span className="text-gray-600" title={row.email || undefined}>
          {row.email || '—'}
        </span>
      ),
    },
    {
      key: 'rol',
      label: 'Rol',
      render: (row) => (row.rol ? <Badge>{row.rol.nombre}</Badge> : '—'),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => (
        <span className="inline-flex flex-wrap items-center gap-2">
          {row.activo ? <Badge tone="solid">Activo</Badge> : <Badge>Inactivo</Badge>}
          {row.must_change_password && <Badge>Cambio pendiente</Badge>}
        </span>
      ),
    },
    {
      key: 'ultimo_acceso',
      label: 'Último acceso',
      render: (row) => <span className="text-gray-600">{formatDateTime(row.ultimo_acceso)}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Usuarios"
        action={
          <>
            <DebouncedSearch
              placeholder="Buscar por nombre, correo o DNI…"
              onSearch={(value) => list.updateFilter('nombre_completo', value || null)}
            />
            <Select
              label="Rol"
              labelHidden
              containerClassName="w-44"
              options={rolOptions}
              value={String(list.query.fields.find((f) => f.field === 'rol_id')?.value ?? '')}
              onChange={(event) =>
                list.updateFilter('rol_id', event.target.value ? Number(event.target.value) : null)
              }
            />
            <Select
              label="Estado"
              labelHidden
              containerClassName="w-28"
              options={[
                { value: '', label: 'Todos' },
                { value: '1', label: 'Activos' },
                { value: '0', label: 'Inactivos' },
              ]}
              value={(() => {
                const field = list.query.fields.find((f) => f.field === 'activo')
                if (!field) return ''
                return field.value ? '1' : '0'
              })()}
              onChange={(event) =>
                list.updateFilter(
                  'activo',
                  event.target.value === '' ? null : event.target.value === '1',
                )
              }
            />
            {perms?.crear && (
              <Button
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus size={16} weight="bold" />
                Nuevo usuario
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
              rows={list.rows}
              rowKey={(row) => row.id}
              loading={list.isLoading}
              emptyTitle="Sin usuarios"
              emptyDescription="Crea el primer usuario para dar acceso al sistema."
              rowActions={(row) => (
                <>
                  <ActionButton label="Ver detalle" onClick={() => setDetailId(row.id)}>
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
                </>
              )}
            />
            {list.pagination && (
              <Pagination pagination={list.pagination} onPageChange={list.setPage} loading={list.isFetching} />
            )}
          </>
        )}
      </div>

      {formOpen && <UsuarioFormModal usuario={editing} onClose={() => setFormOpen(false)} />}
      <UsuarioDetailModal open={detailId !== null} usuarioId={detailId} onClose={() => setDetailId(null)} />

      <ConfirmDialog
        open={deleting !== null}
        title="Eliminar usuario"
        message={`¿Seguro que quieres eliminar al usuario "${deleting ? `${deleting.nombres} ${deleting.apellidos}` : ''}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={removeMutation.isPending}
        error={removeMutation.error}
        onConfirm={() => {
          if (deleting) removeMutation.mutate(deleting.id)
        }}
        onCancel={() => {
          removeMutation.reset()
          setDeleting(null)
        }}
      />
    </div>
  )
}

