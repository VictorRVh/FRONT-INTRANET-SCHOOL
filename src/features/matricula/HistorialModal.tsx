import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { fetchList } from '@/features/shared/api'
import { formatDate } from '@/lib/format'

interface HistorialModalProps {
  matricula: Record<string, unknown>
  onClose: () => void
}

interface Movimiento {
  id: number
  fecha_movimiento: string | null
  motivo: string | null
  estado_anterior: string | null
  estado_nuevo: string | null
  tipo_movimiento?: { nombre?: string } | null
  aula_origen?: { nombre?: string } | null
  aula_destino?: { nombre?: string } | null
}

export function HistorialModal({ matricula, onClose }: HistorialModalProps) {
  const matriculaId = Number(matricula.id)

  const query = useQuery({
    queryKey: ['historial-matricula', 'by-matricula', matriculaId],
    queryFn: () =>
      fetchList<Movimiento>('historial-matricula', {
        perPage: 12,
        page: 1,
        sort: 'fecha_movimiento',
        direction: 'desc',
        fields: [{ field: 'matricula_id', value: matriculaId }],
      }),
  })

  const columns: DataTableColumn<Movimiento>[] = [
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => <span>{row.fecha_movimiento ? formatDate(row.fecha_movimiento) : '-'}</span>,
    },
    {
      key: 'tipo',
      label: 'Movimiento',
      render: (row) => <span>{row.tipo_movimiento?.nombre ?? '-'}</span>,
    },
    {
      key: 'ruta',
      label: 'Aula',
      render: (row) => (
        <span>
          {row.aula_origen?.nombre ?? '-'} {'\u2192'} {row.aula_destino?.nombre ?? '-'}
        </span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) =>
        row.estado_nuevo ? (
          <Badge tone={row.estado_nuevo === 'activa' ? 'solid' : 'neutral'}>
            {row.estado_anterior ? `${row.estado_anterior} \u2192 ` : ''}
            {row.estado_nuevo}
          </Badge>
        ) : (
          <span>-</span>
        ),
    },
    { key: 'motivo', label: 'Motivo', render: (row) => <span>{row.motivo ?? '-'}</span> },
  ]

  return (
    <Modal open title="Historial de matrícula" onClose={onClose} size="lg">
      {query.isLoading ? (
        <div className="flex items-center justify-center py-10">
          <Spinner />
        </div>
      ) : query.isError ? (
        <p className="py-6 text-center text-sm text-gray-600">No se pudo cargar el historial.</p>
      ) : (query.data?.data.length ?? 0) === 0 ? (
        <EmptyState
          title="Sin movimientos"
          description="Esta matrícula aún no tiene movimientos registrados."
        />
      ) : (
        <div className="max-h-[60vh] overflow-y-auto">
          <DataTable
            columns={columns}
            rows={query.data?.data ?? []}
            rowKey={(row) => row.id}
            minWidthClassName="min-w-[560px]"
          />
        </div>
      )}
    </Modal>
  )
}
