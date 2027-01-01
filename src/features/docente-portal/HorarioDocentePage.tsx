import { useQuery } from '@tanstack/react-query'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { QueryState } from '@/features/shared/QueryState'
import { docenteApi, horaCorta } from '@/features/shared/api'
import type { DetalleHorario } from '@/features/shared/api'

export function HorarioDocentePage() {
  const horario = useQuery({
    queryKey: ['docente', 'horario'],
    queryFn: docenteApi.horario,
  })

  const filas = [...(horario.data ?? [])].sort(
    (a, b) =>
      a.dia_orden - b.dia_orden ||
      a.hora_inicio.localeCompare(b.hora_inicio) ||
      a.curso.localeCompare(b.curso),
  )

  const columns: DataTableColumn<DetalleHorario>[] = [
    { key: 'dia', label: 'Día', render: (fila) => fila.dia },
    {
      key: 'hora',
      label: 'Hora',
      render: (fila) => `${horaCorta(fila.hora_inicio)} – ${horaCorta(fila.hora_fin)}`,
    },
    {
      key: 'curso',
      label: 'Curso',
      render: (fila) => <span className="font-medium text-gray-900">{fila.curso}</span>,
    },
    { key: 'grupo', label: 'Grupo', render: (fila) => fila.grupo },
    { key: 'aula', label: 'Aula', render: (fila) => fila.aula },
  ]

  return (
    <div>
      <PageHeader title="Horario" description="Horario semanal asignado." />
      <QueryState queries={[horario]}>
        <DataTable
          columns={columns}
          rows={filas}
          rowKey={(fila) => fila.horario_detalle_id}
          emptyTitle="Sin horario asignado"
          emptyDescription="No tienes bloques de horario registrados."
        />
      </QueryState>
    </div>
  )
}
