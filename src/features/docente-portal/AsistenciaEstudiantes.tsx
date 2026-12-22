import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi, fechaHoy, horaCorta } from '@/features/shared/api'
import type { AsistenciaDia, EstudianteRoster } from '@/features/shared/api'

type EstadoAsistencia = 'presente' | 'tardanza' | 'ausente' | 'justificado'

const ESTADOS: readonly EstadoAsistencia[] = ['presente', 'tardanza', 'ausente', 'justificado']

function normalizar(estado: string | null | undefined): EstadoAsistencia {
  return ESTADOS.includes(estado as EstadoAsistencia)
    ? (estado as EstadoAsistencia)
    : 'presente'
}

function esFalta(estado: EstadoAsistencia): boolean {
  return estado === 'ausente' || estado === 'justificado'
}

interface AsistenciaEstudiantesProps {
  grupoId: number
  estudiantes: EstudianteRoster[]
}

/**
 * Estudiantes de la sección con toma de asistencia en la misma lista:
 * sin marcar = asistió, marcado = faltó; al costado, tardanza o permiso.
 */
export function AsistenciaEstudiantes({ grupoId, estudiantes }: AsistenciaEstudiantesProps) {
  const [tomando, setTomando] = useState(false)
  const [fecha, setFecha] = useState(fechaHoy)
  const [detalleId, setDetalleId] = useState(0)
  const [error, setError] = useState('')

  const horario = useQuery({
    queryKey: ['docente', 'horario'],
    queryFn: docenteApi.horario,
    enabled: grupoId > 0,
  })

  const sesiones = useMemo(
    () => (horario.data ?? []).filter((item) => item.grupo_id === grupoId),
    [horario.data, grupoId],
  )

  const columnasRoster: DataTableColumn<EstudianteRoster>[] = [
    { key: 'codigo', label: 'Código', render: (fila) => fila.codigo ?? '—' },
    { key: 'dni', label: 'DNI', render: (fila) => fila.dni ?? '—' },
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    { key: 'estado', label: 'Estado', render: (fila) => <Badge>{fila.estado_estudiante}</Badge> },
  ]

  const iniciar = () => {
    setError('')
    setFecha(fechaHoy())
    if (sesiones.length === 0) {
      setError('Esta sección no tiene clases registradas en el horario.')
      return
    }
    const hoyOrden = new Date().getDay()
    const sesion = sesiones.find((item) => item.dia_orden === hoyOrden) ?? sesiones[0]
    setDetalleId(sesion.horario_detalle_id)
    setTomando(true)
  }

  if (!tomando) {
    return (
      <div>
        <div className="mb-3 flex justify-end">
          <Button size="sm" onClick={iniciar}>
            Tomar asistencia
          </Button>
        </div>
        {error && (
          <p role="alert" className="mb-3 text-sm text-gray-900">
            {error}
          </p>
        )}
        <DataTable
          columns={columnasRoster}
          rows={estudiantes}
          rowKey={(fila) => String(fila.estudiante_id)}
          emptyTitle="Sin estudiantes"
          emptyDescription="Esta sección aún no tiene matrículas activas."
        />
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Input
            label="Fecha"
            type="date"
            className="w-40"
            value={fecha}
            onChange={(evento) => setFecha(evento.target.value)}
          />
          <Select
            label="Clase"
            containerClassName="w-64"
            value={String(detalleId)}
            onChange={(evento) => setDetalleId(Number(evento.target.value))}
            options={sesiones.map((sesion) => ({
              value: String(sesion.horario_detalle_id),
              label: `${sesion.dia} ${horaCorta(sesion.hora_inicio)} · ${sesion.curso}`,
            }))}
          />
        </div>
        <Button variant="secondary" size="sm" onClick={() => setTomando(false)}>
          Cancelar
        </Button>
      </div>

      {detalleId > 0 && (
        <ListaAsistencia key={`${detalleId}-${fecha}`} detalleId={detalleId} fecha={fecha} />
      )}
    </div>
  )
}

interface ListaAsistenciaProps {
  detalleId: number
  fecha: string
}

function ListaAsistencia({ detalleId, fecha }: ListaAsistenciaProps) {
  const asistencia = useQuery({
    queryKey: ['docente', 'asistencia-dia', detalleId, fecha],
    queryFn: () => docenteApi.asistenciaDia(detalleId, fecha),
  })

  return (
    <QueryState queries={[asistencia]}>
      {asistencia.data ? <FormularioAsistencia asistencia={asistencia.data} /> : null}
    </QueryState>
  )
}

function FormularioAsistencia({ asistencia }: { asistencia: AsistenciaDia }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [estados, setEstados] = useState<Record<number, EstadoAsistencia>>(() =>
    Object.fromEntries(
      asistencia.estudiantes.map((estudiante) => [
        estudiante.estudiante_id,
        normalizar(estudiante.estado),
      ]),
    ),
  )

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.guardarAsistencia(
        asistencia.sesion.horario_detalle_id,
        asistencia.fecha,
        asistencia.estudiantes.map((estudiante) => ({
          estudiante_id: estudiante.estudiante_id,
          estado: estados[estudiante.estudiante_id] ?? 'presente',
        })),
      ),
    onSuccess: () => {
      setMensaje('Asistencia guardada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar la asistencia.')),
  })

  const conteo = useMemo(() => {
    const totales: Record<EstadoAsistencia, number> = {
      presente: 0,
      tardanza: 0,
      ausente: 0,
      justificado: 0,
    }
    for (const estudiante of asistencia.estudiantes) {
      const estado = estados[estudiante.estudiante_id] ?? 'presente'
      totales[estado] += 1
    }
    return totales
  }, [asistencia.estudiantes, estados])

  const actualizar = (estudianteId: number, estado: EstadoAsistencia) => {
    setMensaje('')
    setEstados((anterior) => ({ ...anterior, [estudianteId]: estado }))
  }

  const columnas: DataTableColumn<EstudianteRoster>[] = [
    {
      key: 'asistio',
      label: 'Asistencia',
      render: (fila) => {
        const estado = estados[fila.estudiante_id] ?? 'presente'
        const falto = esFalta(estado)
        return (
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-900">
            <input
              type="checkbox"
              className="size-4 accent-gray-900"
              checked={falto}
              onChange={(evento) =>
                actualizar(fila.estudiante_id, evento.target.checked ? 'ausente' : 'presente')
              }
            />
            <span className="font-medium">{falto ? 'Faltó' : 'Asistió'}</span>
          </label>
        )
      },
    },
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    {
      key: 'detalle',
      label: 'Otro estado',
      render: (fila) => {
        const estado = estados[fila.estudiante_id] ?? 'presente'
        const valor = estado === 'tardanza' || estado === 'justificado' ? estado : ''
        return (
          <Select
            label={`Estado de ${fila.nombre_completo}`}
            labelHidden
            containerClassName="w-40"
            value={valor}
            onChange={(evento) => {
              const nuevo = evento.target.value
              if (nuevo === 'tardanza' || nuevo === 'justificado') {
                actualizar(fila.estudiante_id, nuevo)
                return
              }
              actualizar(fila.estudiante_id, esFalta(estado) ? 'ausente' : 'presente')
            }}
            options={[
              { value: '', label: '—' },
              { value: 'tardanza', label: 'Tardanza' },
              { value: 'justificado', label: 'Permiso' },
            ]}
          />
        )
      },
    },
  ]

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
          <Badge tone={asistencia.registrada ? 'solid' : 'neutral'}>
            {asistencia.registrada ? 'Registrada' : 'Pendiente'}
          </Badge>
          <span className="tabular-nums">
            Presentes {conteo.presente} · Tardanzas {conteo.tardanza} · Faltas {conteo.ausente} ·
            Permisos {conteo.justificado}
          </span>
          {mensaje && <span className="font-medium text-gray-900">{mensaje}</span>}
        </div>
        <Button size="sm" loading={guardar.isPending} onClick={() => guardar.mutate()}>
          Guardar
        </Button>
      </div>
      <DataTable
        columns={columnas}
        rows={asistencia.estudiantes}
        rowKey={(fila) => String(fila.estudiante_id)}
        emptyTitle="Sin estudiantes"
        emptyDescription="Este aula aún no tiene matrículas activas."
      />
    </div>
  )
}
