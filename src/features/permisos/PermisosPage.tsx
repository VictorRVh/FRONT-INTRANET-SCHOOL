import { Badge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { DebouncedSearch } from '@/features/shared/DebouncedSearch'
import { ListError } from '@/features/shared/ListError'
import { useList } from '@/features/shared/useList'
import { permisosApi } from '@/features/shared/api'
import type { PermisoCompleto } from '@/features/shared/api'

export function PermisosPage() {
  const list = useList<PermisoCompleto>({ queryKey: 'permisos', fetcher: permisosApi.list })

  const columns: DataTableColumn<PermisoCompleto>[] = [
    {
      key: 'nombre',
      label: 'Nombre',
      render: (row) => <span className="font-medium text-gray-900">{row.nombre}</span>,
    },
    { key: 'slug', label: 'Slug', render: (row) => <span className="text-gray-600">{row.slug}</span> },
    { key: 'modulo', label: 'Módulo', render: (row) => <Badge>{row.modulo}</Badge> },
    {
      key: 'descripcion',
      label: 'Descripción',
      render: (row) => <span className="line-clamp-1 whitespace-normal">{row.descripcion ?? '—'}</span>,
    },
  ]

  return (
    <div>
      <PageHeader title="Permisos" />

      <div className="mb-4">
        <DebouncedSearch placeholder="Buscar por nombre…" onSearch={(value) => list.updateFilter('nombre', value || null)} />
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
              emptyTitle="Sin permisos"
              emptyDescription="No hay permisos registrados en el sistema."
            />
            {list.pagination && (
              <Pagination pagination={list.pagination} onPageChange={list.setPage} loading={list.isFetching} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

