import { useState } from 'react'
import { Printer } from '@phosphor-icons/react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { horarioApi, useApiList, useApiPost } from '@/features/shared/api'
import type { Aula, Disponibilidad, Grilla, OcupacionHorario } from '@/features/shared/api'
import { apiErrorMessage } from '@/lib/http'
import { GrillaHorario } from './GrillaHorario'
import { claveSlot, esBloqueRecreo } from './utils'

interface HorarioStepProps {
  anioId: number
  anioNombre: string
  aula: Aula
  tipo: 'oficial' | 'provisional'
  canEdit: boolean
}

export function HorarioStep({ anioId, anioNombre, aula, tipo, canEdit }: HorarioStepProps) {
  const [docenteId, setDocenteId] = useState<number | null>(null)
  const [grupoId, setGrupoId] = useState<number | null>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)

  const grillaQuery = useApiPost<Grilla>(
    '/academico/horario/grilla',
    { anio_lectivo_id: anioId, aula_id: aula.id, tipo },
    { enabled: Boolean(aula.id) },
  )

  const grilla = grillaQuery.data
  const detalles = grilla?.detalles ?? []
  const dias = grilla?.dias ?? []
  const bloques = grilla?.bloques ?? []
  const grupos = grilla?.grupos ?? []
  const grupoSeleccionado = grupos.find((grupo) => grupo.id === grupoId) ?? null
  const docenteSeleccionadoId = grupoSeleccionado?.docente_id ?? null

  const ocupacionDocenteQuery = useApiPost<OcupacionHorario[]>(
    '/academico/horario/ocupacion-docente',
    {
      anio_lectivo_id: anioId,
      docente_id: docenteSeleccionadoId ?? 0,
      tipo,
    },
    { enabled: canEdit && Boolean(docenteSeleccionadoId) },
  )
  const disponibilidadDocenteQuery = useApiList<Disponibilidad>(
    'disponibilidad-docente',
    {
      fields: docenteSeleccionadoId
        ? [{ field: 'docente_id', value: docenteSeleccionadoId }]
        : [],
    },
    { enabled: canEdit && Boolean(docenteSeleccionadoId) },
  )
  const disponibilidadCursoQuery = useApiList<Disponibilidad>(
    'disponibilidad-asignatura',
    {
      fields: grupoSeleccionado
        ? [{ field: 'curso_id', value: grupoSeleccionado.curso_id }]
        : [],
    },
    { enabled: canEdit && Boolean(grupoSeleccionado) },
  )

  const ocupadosPorDocente = new Map<string, string>()
  for (const item of ocupacionDocenteQuery.data ?? []) {
    if (item.aula_id === aula.id) continue
    const clave = claveSlot(item.dia_semana_id, item.bloque_horario_id)
    const etiqueta = `${item.curso ?? 'Curso'} · ${item.aula}`
    const previo = ocupadosPorDocente.get(clave)
    ocupadosPorDocente.set(clave, previo ? `${previo} / ${etiqueta}` : etiqueta)
  }

  const noDisponibleDocente = new Set(
    (disponibilidadDocenteQuery.data?.data ?? [])
      .filter((item) => !item.disponible)
      .map((item) => claveSlot(item.dia_semana_id, item.bloque_horario_id)),
  )
  const noDisponibleCurso = new Set(
    (disponibilidadCursoQuery.data?.data ?? [])
      .filter((item) => !item.disponible)
      .map((item) => claveSlot(item.dia_semana_id, item.bloque_horario_id)),
  )

  const asignar = useMutation({
    mutationFn: (payload: {
      horario_id: number
      grupo_id: number
      dia_semana_id: number
      bloque_horario_id: number
    }) => horarioApi.asignar(payload),
    onSuccess: () => {
      setMensaje(null)
      void grillaQuery.refetch()
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo asignar el bloque.')),
  })

  const quitar = useMutation({
    mutationFn: (detalleId: number) => horarioApi.quitar(detalleId),
    onSuccess: () => {
      setMensaje(null)
      void grillaQuery.refetch()
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo quitar el bloque.')),
  })

  const docentes = [
    ...new Map(
      detalles
        .filter((detalle) => detalle.docente_id !== null)
        .map((detalle) => [
          detalle.docente_id as number,
          { id: detalle.docente_id as number, nombre: detalle.docente ?? 'Docente' },
        ]),
    ).values(),
  ]

  const detallesVisibles =
    docenteId === null ? detalles : detalles.filter((detalle) => detalle.docente_id === docenteId)

  const porSlot = new Map(
    detallesVisibles.map((detalle) => [
      claveSlot(detalle.dia_semana_id, detalle.bloque_horario_id),
      detalle,
    ]),
  )

  const editando = canEdit && docenteId === null && Boolean(grilla?.horario)

  function motivoBloqueo(diaId: number, bloqueId: number): string | null {
    if (!grupoSeleccionado) return null
    const clave = claveSlot(diaId, bloqueId)

    if (grupoSeleccionado.horas_semanales <= 0) {
      return `${grupoSeleccionado.curso} no tiene horas semanales configuradas.`
    }

    if (grupoSeleccionado.asignadas >= grupoSeleccionado.horas_semanales) {
      return `${grupoSeleccionado.curso} ya tiene asignadas sus ${grupoSeleccionado.horas_semanales} h semanales.`
    }

    const ocupadoDocente = ocupadosPorDocente.get(clave)
    if (ocupadoDocente) {
      return `El docente ${grupoSeleccionado.docente ?? ''} ya tiene clase en ${ocupadoDocente} en ese bloque.`
    }

    if (noDisponibleDocente.has(clave)) {
      return `El docente ${grupoSeleccionado.docente ?? ''} no está disponible en ese bloque.`
    }

    if (noDisponibleCurso.has(clave)) {
      return `El curso ${grupoSeleccionado.curso} no está disponible en ese bloque.`
    }

    return null
  }

  return (
    <QueryState queries={[grillaQuery]}>
      <div>
        <style
          dangerouslySetInnerHTML={{
            __html:
              '@media print { body * { visibility: hidden; } #horario-impresion, #horario-impresion * { visibility: visible; } #horario-impresion { position: absolute; left: 0; top: 0; width: 100%; } }',
          }}
        />

        <div className="mb-4 flex flex-wrap items-end justify-between gap-2 print:hidden">
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-64">
              <Select
                label="Vista"
                options={[
                  { value: '', label: 'Todo el aula' },
                  ...docentes.map((docente) => ({
                    value: String(docente.id),
                    label: docente.nombre,
                  })),
                ]}
                value={docenteId === null ? '' : String(docenteId)}
                onChange={(event) => {
                  setDocenteId(event.target.value ? Number(event.target.value) : null)
                  setMensaje(null)
                }}
                disabled={docentes.length === 0}
              />
            </div>
          </div>
          <Button variant="secondary" onClick={() => window.print()} disabled={!grilla?.horario}>
            <Printer size={16} /> Imprimir
          </Button>
        </div>

        {canEdit && grilla?.horario ? (
          docenteId !== null ? (
            <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-600 print:hidden">
              Selecciona "Todo el aula" en la vista para editar las asignaciones.
            </div>
          ) : (
            <section className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 print:hidden">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs font-semibold text-gray-900">Asignación manual</p>
                <p className="text-[11px] text-gray-600">
                  Elige un curso y haz clic en un bloque libre. Usa "Quitar" para liberar un bloque.
                </p>
              </div>
              {grupos.length === 0 ? (
                <p className="mt-2 text-xs text-gray-600">El aula no tiene cursos activos.</p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {grupos.map((grupo) => {
                    const activo = grupo.id === grupoId
                    const completo =
                      grupo.horas_semanales > 0 && grupo.asignadas >= grupo.horas_semanales
                    return (
                      <button
                        key={grupo.id}
                        type="button"
                        onClick={() => {
                          setGrupoId(activo ? null : grupo.id)
                          setMensaje(null)
                        }}
                        className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                          activo
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                        }`}
                      >
                        <span className="block text-[12px] font-medium">{grupo.curso}</span>
                        <span
                          className={`block text-[11px] ${
                            activo ? 'text-gray-200' : 'text-gray-500'
                          }`}
                        >
                          {grupo.docente ?? 'Sin docente'} · {grupo.asignadas}/
                          {grupo.horas_semanales} h{completo ? ' · completo' : ''}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
              {grupoSeleccionado &&
              grupoSeleccionado.horas_semanales > 0 &&
              grupoSeleccionado.asignadas >= grupoSeleccionado.horas_semanales ? (
                <p className="mt-2 text-[11px] text-gray-600">
                  {grupoSeleccionado.curso} ya tiene sus horas completas; quita un bloque para
                  reasignarlo.
                </p>
              ) : null}
              {mensaje ? (
                <div
                  className="mt-3 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800"
                  role="alert"
                >
                  {mensaje}
                </div>
              ) : null}
            </section>
          )
        ) : null}

        {!grilla?.horario ? (
          <p className="py-8 text-center text-sm text-gray-600">
            Aún no se ha generado un horario para esta aula.
          </p>
        ) : (
          <div id="horario-impresion" className="p-4">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-gray-900">
                Horario {grilla.horario.tipo} · {aula.nombre}
                {aula.seccion ? ` · Sección ${aula.seccion.nombre}` : ''}
              </h2>
              <p className="text-xs text-gray-600">
                {anioNombre} · {tipo === 'oficial' ? 'Oficial' : 'Provisional'} ·{' '}
                {grilla.horario.estado}
                {grilla.horario.fecha_generacion
                  ? ` · generado el ${grilla.horario.fecha_generacion.slice(0, 10)}`
                  : ''}
              </p>
            </div>

            <GrillaHorario
              dias={dias}
              bloques={bloques}
              horas="block"
              minWidthClassName="min-w-[720px]"
              cellClassName={(dia) =>
                `min-w-28 border-l border-gray-100 px-2 py-2 align-top ${
                  dia.laborable ? '' : 'bg-gray-50'
                }`
              }
              renderCelda={(dia, bloque) => {
                if (esBloqueRecreo(bloque)) {
                  return <span className="text-[12px] font-medium text-gray-400">Recreo</span>
                }
                const clave = claveSlot(dia.id, bloque.id)
                const detalle = porSlot.get(clave)
                if (detalle) {
                  return (
                    <div
                      className="flex items-start justify-between gap-1"
                      title={`${detalle.curso ?? ''} · ${detalle.docente ?? ''}`}
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {detalle.curso ?? 'Asignatura'}
                        </p>
                        <p className="mt-0.5 text-[12px] text-gray-600">
                          {detalle.docente ?? 'Sin docente'}
                        </p>
                      </div>
                      {editando ? (
                        <button
                          type="button"
                          aria-label={`Quitar ${detalle.curso ?? 'asignatura'} de ${dia.nombre} ${bloque.nombre}`}
                          title="Quitar bloque"
                          disabled={quitar.isPending || asignar.isPending}
                          onClick={() => quitar.mutate(detalle.id)}
                          className="rounded border border-gray-200 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 hover:border-gray-400 hover:text-gray-900 disabled:opacity-50 print:hidden"
                        >
                          Quitar
                        </button>
                      ) : null}
                    </div>
                  )
                }
                if (!editando || !grupoSeleccionado || !dia.laborable) {
                  return <span className="text-gray-300">—</span>
                }
                const motivo = motivoBloqueo(dia.id, bloque.id)
                if (motivo) {
                  return (
                    <button
                      type="button"
                      title={motivo}
                      onClick={() => setMensaje(motivo)}
                      className="min-h-14 w-full rounded border border-gray-200 bg-gray-50 px-2 py-2 text-left text-[11px] text-gray-400 hover:border-gray-400 print:hidden"
                    >
                      —
                    </button>
                  )
                }
                return (
                  <button
                    type="button"
                    title={`Asignar ${grupoSeleccionado.curso}`}
                    disabled={asignar.isPending || quitar.isPending || !grilla.horario}
                    onClick={() => {
                      if (!grilla.horario) return
                      asignar.mutate({
                        horario_id: grilla.horario.id,
                        grupo_id: grupoSeleccionado.id,
                        dia_semana_id: dia.id,
                        bloque_horario_id: bloque.id,
                      })
                    }}
                    className="min-h-14 w-full rounded border border-dashed border-gray-300 bg-white px-2 py-2 text-center text-[12px] font-medium text-gray-500 transition-colors hover:border-gray-900 hover:text-gray-900 disabled:opacity-50 print:hidden"
                  >
                    + Asignar
                  </button>
                )
              }}
            />
          </div>
        )}
      </div>
    </QueryState>
  )
}
