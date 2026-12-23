import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type { EvidenciaEvaluacion, GrupoDocente } from '@/features/shared/api'
import { ConfiguracionEvaluacionModal } from './ConfiguracionEvaluacionModal'

/** Notas: evaluar estudiantes y configurar la estructura de evaluación. */
export function EvaluacionPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0
  const periodoId = Number(params.get('periodo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })
  const grupo = (grupos.data ?? []).find((item) => item.grupo_id === grupoId)

  const periodoActivo =
    periodoId > 0 ? periodoId : (periodos.data?.find((item) => !item.vencido)?.periodo_id ?? 0)

  function cambiarPeriodo(valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set('periodo', valor)
    else siguiente.delete('periodo')
    setParams(siguiente)
  }

  const selectorGrupo = !embedded ? (
    <Select
      label="Curso y sección"
      labelHidden
      containerClassName="w-full sm:w-64"
      value={grupo ? String(grupoId) : ''}
      onChange={(evento) => {
        const siguiente = new URLSearchParams(params)
        if (evento.target.value) siguiente.set('grupo', evento.target.value)
        else siguiente.delete('grupo')
        setParams(siguiente)
      }}
      options={[
        { value: '', label: 'Elige curso y sección' },
        ...(grupos.data ?? []).map((item) => ({
          value: String(item.grupo_id),
          label: [item.area_curricular, item.curso, item.aula].filter(Boolean).join(' · '),
        })),
      ]}
    />
  ) : null

  const selectorPeriodo = (
    <Select
      label="Periodo"
      labelHidden
      containerClassName="w-56"
      value={periodoActivo || ''}
      onChange={(evento) => cambiarPeriodo(evento.target.value)}
      options={[
        { value: '', label: 'Seleccione periodo' },
        ...(periodos.data ?? []).map((periodo) => ({
          value: String(periodo.periodo_id),
          label: periodo.vencido ? `${periodo.nombre} · cerrado` : periodo.nombre,
        })),
      ]}
    />
  )

  return (
    <div>
      {embedded ? (
        <div className="mb-4 flex flex-wrap items-end gap-2">{selectorPeriodo}</div>
      ) : (
        <PageHeader
          title="Notas"
          description={
            grupo
              ? [grupo.area_curricular, grupo.curso, grupo.aula].filter(Boolean).join(' · ')
              : undefined
          }
          action={
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {selectorGrupo}
              {selectorPeriodo}
            </div>
          }
        />
      )}

      <QueryState queries={[grupos, periodos]}>
        {!grupo ? (
          <EmptyState
            title={(grupos.data ?? []).length === 0 ? 'Sin cursos asignados' : 'Elige curso y sección'}
          />
        ) : periodoActivo === 0 ? (
          <EmptyState title="Sin periodo activo" />
        ) : (
          <EvaluarEstudiantes
            key={`${grupo.grupo_id}-${periodoActivo}`}
            grupo={grupo}
            periodoId={periodoActivo}
          />
        )}
      </QueryState>
    </div>
  )
}

function claveCelda(elementoId: number, estudianteId: number): string {
  return `${elementoId}-${estudianteId}`
}

function EvaluarEstudiantes({
  grupo,
  periodoId,
}: {
  grupo: GrupoDocente
  periodoId: number
}) {
  const queryClient = useQueryClient()
  const [borrador, setBorrador] = useState<Record<string, string>>({})
  const [mensaje, setMensaje] = useState('')
  const [configAbierta, setConfigAbierta] = useState(false)

  const registro = useQuery({
    queryKey: ['docente', 'evaluacion-registro', grupo.grupo_id, periodoId],
    queryFn: () => docenteApi.evaluacionRegistro(grupo.grupo_id, periodoId),
  })

  const evaluaciones = registro.data?.evidencias ?? []
  const estudiantes = registro.data?.estudiantes ?? []

  const guardadas = new Map<string, number | null>()
  for (const evaluacion of registro.data?.evidencias ?? []) {
    for (const valoracion of evaluacion.valoraciones) {
      guardadas.set(
        claveCelda(evaluacion.elemento_evaluacion_id, valoracion.estudiante_id),
        valoracion.nota,
      )
    }
  }

  function textoGuardado(elementoId: number, estudianteId: number): string {
    const nota = guardadas.get(claveCelda(elementoId, estudianteId))
    return nota !== null && nota !== undefined ? String(nota) : ''
  }

  function textoCelda(elementoId: number, estudianteId: number): string {
    const clave = claveCelda(elementoId, estudianteId)
    return borrador[clave] ?? textoGuardado(elementoId, estudianteId)
  }

  function notaCelda(elementoId: number, estudianteId: number): number | null {
    const texto = textoCelda(elementoId, estudianteId).trim()
    if (texto === '') return null
    const valor = Number(texto)
    return Number.isFinite(valor) ? valor : null
  }

  function esSucia(elementoId: number, estudianteId: number): boolean {
    const clave = claveCelda(elementoId, estudianteId)
    return borrador[clave] !== undefined && borrador[clave] !== textoGuardado(elementoId, estudianteId)
  }

  function cambiarCelda(elementoId: number, estudianteId: number, valor: string) {
    setBorrador((previo) => ({ ...previo, [claveCelda(elementoId, estudianteId)]: valor }))
  }

  const clavesSucias = Object.keys(borrador).filter((clave) => {
    const [elementoId, estudianteId] = clave.split('-').map(Number)
    return borrador[clave] !== textoGuardado(elementoId, estudianteId)
  })

  const guardar = useMutation({
    mutationFn: async () => {
      const elementoIds = [
        ...new Set(clavesSucias.map((clave) => Number(clave.split('-')[0]))),
      ]
      for (const elementoId of elementoIds) {
        const evaluacion = evaluaciones.find(
          (item) => item.elemento_evaluacion_id === elementoId,
        )
        const items = estudiantes.map((estudiante) => ({
          estudiante_id: estudiante.estudiante_id,
          nota: notaCelda(elementoId, estudiante.estudiante_id),
          valoracion:
            evaluacion?.valoraciones.find(
              (valoracion) => valoracion.estudiante_id === estudiante.estudiante_id,
            )?.valoracion ?? null,
        }))
        await docenteApi.evaluacionValoracionGuardar(elementoId, items)
      }
      return elementoIds.length
    },
    onSuccess: (cantidad) => {
      setBorrador({})
      setMensaje(
        cantidad === 0
          ? 'No hay cambios por guardar.'
          : 'Calificaciones guardadas.',
      )
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudieron guardar las notas.')),
  })

  function guardarCambios() {
    for (const clave of clavesSucias) {
      const texto = borrador[clave].trim()
      if (texto === '') continue
      const valor = Number(texto)
      if (!Number.isFinite(valor) || valor < 0 || valor > 20) {
        setMensaje('Las notas deben estar entre 0 y 20.')
        return
      }
    }
    guardar.mutate()
  }

  return (
    <div>
      {mensaje && (
        <p role="status" className="mb-3 text-xs text-gray-700">
          {mensaje}
        </p>
      )}

      <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={() => setConfigAbierta(true)}>
          Configuración de evaluación
        </Button>
        <Button
          size="sm"
          loading={guardar.isPending}
          disabled={clavesSucias.length === 0}
          onClick={guardarCambios}
        >
          Guardar cambios
        </Button>
      </div>

      <QueryState queries={[registro]}>
        {evaluaciones.length === 0 ? (
          <EmptyState title="Sin evaluaciones configuradas" />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
            <table className="w-full min-w-[560px] text-left text-[12px] leading-4">
              <thead>
                <tr className="bg-gray-50">
                  <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
                    Estudiante
                  </th>
                  {evaluaciones.map((evaluacion) => (
                    <th
                      key={evaluacion.elemento_evaluacion_id}
                      scope="col"
                      className="px-3 py-2 font-semibold text-gray-600"
                    >
                      {evaluacion.nombre ?? '-'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {estudiantes.map((estudiante) => (
                  <tr key={estudiante.estudiante_id}>
                    <td className="px-4 py-2 font-medium text-gray-900">
                      {estudiante.nombre_completo}
                    </td>
                    {evaluaciones.map((evaluacion) => (
                      <td key={evaluacion.elemento_evaluacion_id} className="px-3 py-1">
                        <CeldaNota
                          elementoId={evaluacion.elemento_evaluacion_id}
                          estudianteId={estudiante.estudiante_id}
                          estudiante={estudiante.nombre_completo}
                          evaluacion={evaluacion}
                          textoCelda={textoCelda}
                          esSucia={esSucia}
                          cambiarCelda={cambiarCelda}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </QueryState>

      {configAbierta && (
        <ConfiguracionEvaluacionModal
          grupoId={grupo.grupo_id}
          periodoId={periodoId}
          onClose={() => {
            setConfigAbierta(false)
            void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
          }}
        />
      )}
    </div>
  )
}

function CeldaNota({
  elementoId,
  estudianteId,
  estudiante,
  evaluacion,
  textoCelda,
  esSucia,
  cambiarCelda,
}: {
  elementoId: number
  estudianteId: number
  estudiante: string
  evaluacion: EvidenciaEvaluacion
  textoCelda: (elementoId: number, estudianteId: number) => string
  esSucia: (elementoId: number, estudianteId: number) => boolean
  cambiarCelda: (elementoId: number, estudianteId: number, valor: string) => void
}) {
  const sucia = esSucia(elementoId, estudianteId)
  return (
    <input
      type="number"
      min={0}
      max={20}
      step={0.1}
      inputMode="decimal"
      aria-label={`Nota de ${estudiante} en ${evaluacion.nombre ?? 'evaluación'}`}
      value={textoCelda(elementoId, estudianteId)}
      onChange={(evento) => cambiarCelda(elementoId, estudianteId, evento.target.value)}
      className={`h-8 w-16 rounded-lg border bg-white px-2 text-right text-sm tabular-nums text-gray-900 focus:outline-2 focus:outline-offset-1 focus:outline-gray-500 ${
        sucia ? 'border-gray-900 bg-gray-50' : 'border-gray-500'
      }`}
    />
  )
}
