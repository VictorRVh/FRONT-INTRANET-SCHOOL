import { useQuery } from '@tanstack/react-query'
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
  tipoMovimiento?: { nombre?: string } | null
  aulaOrigen?: { nombre?: string } | null
  aulaDestino?: { nombre?: string } | null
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
      render: (row) => <span>{row.fecha_movimiento ? formatDate(row.fecha_movimiento) : '—'}</span>,
    },
    {
      key: 'tipo',
      label: 'Movimiento',
      render: (row) => <span>{row.tipoMovimiento?.nombre ?? '—'}</span>,
    },
    {
      key: 'ruta',
      label: 'Aula',
      render: (row) => (
        <span>
          {row.aulaOrigen?.nombre ?? '—'} → {row.aulaDestino?.nombre ?? '—'}
        </span>
      ),
    },
    { key: 'motivo', label: 'Motivo', render: (row) => <span>{row.motivo ?? '—'}</span> },
  ]

  return (
    <Modal open title="Historial de matrícula" onClose={onClose}>
      {query.isLoading ? (
        <div className="flex items-center justify-center py-10">
          <Spinner />
        </div>
      ) : query.isError ? (
        <p className="py-6 text-center text-sm text-zinc-500">No se pudo cargar el historial.</p>
      ) : (query.data?.data.length ?? 0) === 0 ? (
        <EmptyState
          title="Sin movimientos"
          description="Este estudiante aún no tiene movimientos registrados."
        />
      ) : (
        <div className="max-h-[60vh] overflow-y-auto">
          <DataTable
            columns={columns}
            rows={query.data?.data ?? []}
            rowKey={(row) => row.id}
          />
        </div>
      )}
    </Modal>
  )
}
