import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { fetchList } from '@/features/shared/api'
import { formatDate } from '@/lib/format'
import type { MovimientoMatricula } from './api'

interface HistorialMatriculaTablaProps {
  matriculaId?: number
  /** Movimientos ya incluidos en la consulta de matrícula (sin endpoint adicional). */
  movimientos?: MovimientoMatricula[]
}

export function HistorialMatriculaTabla({
  matriculaId,
  movimientos,
}: HistorialMatriculaTablaProps) {
  const usarConsulta = movimientos === undefined

  const query = useQuery({
    queryKey: ['historial-matricula', 'by-matricula', matriculaId],
    queryFn: () =>
      fetchList<MovimientoMatricula>('historial-matricula', {
        perPage: 12,
        page: 1,
        sort: 'fecha_movimiento',
        direction: 'desc',
        fields: [{ field: 'matricula_id', value: matriculaId ?? 0 }],
      }),
    enabled: usarConsulta && matriculaId !== undefined,
  })

  const columns: DataTableColumn<MovimientoMatricula>[] = [
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => (
        <span>{row.fecha_movimiento ? formatDate(row.fecha_movimiento) : '-'}</span>
      ),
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
    {
      key: 'motivo',
      label: 'Motivo',
      render: (row) => <span>{row.motivo ?? '-'}</span>,
    },
    {
      key: 'documento',
      label: 'Documento',
      render: (row) => <span>{row.documento_referencia ?? '-'}</span>,
    },
  ]

  if (usarConsulta && query.isLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Spinner />
      </div>
    )
  }

  if (usarConsulta && query.isError) {
    return <p className="py-4 text-sm text-gray-600">No se pudo cargar el historial.</p>
  }

  const rows = usarConsulta ? (query.data?.data ?? []) : (movimientos ?? [])

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Sin movimientos"
        description="Esta matrícula aún no tiene movimientos registrados."
      />
    )
  }

  return (
    <div className="max-h-60 overflow-y-auto">
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        minWidthClassName="min-w-[680px]"
      />
    </div>
  )
}
