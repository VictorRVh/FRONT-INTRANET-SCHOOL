import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { QueryState } from '@/features/shared/QueryState'
import { formatDate } from '@/lib/format'
import { docenteApi, horaCorta } from '@/features/shared/api'
import type { SesionHoy } from '@/features/shared/api'

/** Inicio del docente: sesiones de hoy y pendientes del día. */
export function HoyPage() {
  const navigate = useNavigate()
  const inicio = useQuery({ queryKey: ['docente', 'inicio'], queryFn: docenteApi.inicio })

  const datos = inicio.data
  const columnas: DataTableColumn<SesionHoy>[] = [
    {
      key: 'hora',
      label: 'Hora',
      render: (sesion) => `${horaCorta(sesion.hora_inicio)} – ${horaCorta(sesion.hora_fin)}`,
    },
    { key: 'curso', label: 'Curso', render: (sesion) => <span className="font-medium text-gray-900">{sesion.curso}</span> },
    { key: 'grupo', label: 'Grupo', render: (sesion) => sesion.grupo },
    { key: 'aula', label: 'Aula', render: (sesion) => sesion.aula },
    {
      key: 'estado',
      label: 'Asistencia',
      render: (sesion) => (
        <Badge tone={sesion.asistencia_registrada ? 'solid' : 'neutral'}>
          {sesion.asistencia_registrada ? 'Registrada' : 'Pendiente'}
        </Badge>
      ),
    },
  ]

  const pendientes = [
    {
      id: 'asistencia',
      concepto: 'Sesiones de hoy sin asistencia',
      cantidad: datos?.asistencia_pendiente ?? 0,
      destino: '/docente/asistencia',
      etiqueta: 'Registrar',
    },
    {
      id: 'entregas',
      concepto: 'Entregas por revisar',
      cantidad: datos?.entregas_por_revisar ?? 0,
      destino: '',
      etiqueta: '',
    },
    {
      id: 'grupos',
      concepto: 'Grupos asignados',
      cantidad: datos?.total_grupos ?? 0,
      destino: '/docente/grupos',
      etiqueta: 'Abrir',
    },
  ]

  return (
    <div>
      <PageHeader
        title="Hoy"
        description={
          datos
            ? `${formatDate(datos.fecha)} · Año lectivo ${datos.anio_lectivo}`
            : 'Sesiones y pendientes del día'
        }
      />

      <QueryState queries={[inicio]}>
        <section className="mb-4">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Sesiones de hoy</h2>
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <DataTable
              columns={columnas}
              rows={datos?.sesiones_hoy ?? []}
              rowKey={(sesion) => String(sesion.horario_detalle_id)}
              emptyTitle="Sin sesiones hoy"
              emptyDescription="No tienes bloques de horario asignados para este día."
              rowActions={(sesion) =>
                sesion.asistencia_registrada ? null : (
                  <ActionButton
                    label="Registrar asistencia"
                    onClick={() =>
                      navigate(`/docente/asistencia?grupo=${sesion.grupo_id}&detalle=${sesion.horario_detalle_id}`)
                    }
                  >
                    <ArrowRight size={16} />
                  </ActionButton>
                )
              }
            />
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-gray-900">Pendientes</h2>
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <DataTable
              columns={[
                { key: 'concepto', label: 'Concepto', render: (fila) => <span className="font-medium text-gray-900">{fila.concepto}</span> },
                { key: 'cantidad', label: 'Cantidad', numeric: true, render: (fila) => String(fila.cantidad) },
              ]}
              rows={pendientes}
              rowKey={(fila) => fila.id}
              emptyTitle="Sin pendientes"
              rowActions={(fila) =>
                fila.destino ? (
                  <ActionButton label={fila.etiqueta} onClick={() => navigate(fila.destino)}>
                    <ArrowRight size={16} />
                  </ActionButton>
                ) : null
              }
            />
          </div>
        </section>
      </QueryState>
    </div>
  )
}

