import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Printer } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { ListError } from '@/features/shared/ListError'
import { horarioApi } from './api'
import { claveSlot } from './utils'

interface HorarioStepProps {
  anioId: number
  anioNombre: string
  gradoId: number
  tipo: 'oficial' | 'provisional'
  initialAulaId?: number | null
}

export function HorarioStep({
  anioId,
  anioNombre,
  gradoId,
  tipo,
  initialAulaId = null,
}: HorarioStepProps) {
  const [aulaId, setAulaId] = useState<number | null>(initialAulaId)
  const [docenteId, setDocenteId] = useState<number | null>(null)

  const aulasQuery = useQuery({
    queryKey: ['horario', 'aulas', gradoId, anioId],
    queryFn: () => horarioApi.aulas(gradoId, anioId),
  })

  const aulas = aulasQuery.data?.data ?? []
  const aulaActual =
    aulas.find((aula) => aula.id === aulaId) ??
    aulas.find((aula) => aula.id === initialAulaId) ??
    aulas[0]

  const grillaQuery = useQuery({
    queryKey: ['horario', 'grilla', anioId, aulaActual?.id, tipo],
    queryFn: () => horarioApi.grilla(anioId, aulaActual!.id, tipo),
    enabled: Boolean(aulaActual),
  })

  if (aulasQuery.isLoading || grillaQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    )
  }

  const error = aulasQuery.error ?? grillaQuery.error
  if (error) {
    return (
      <ListError
        error={error}
        onRetry={() => {
          void aulasQuery.refetch()
          void grillaQuery.refetch()
        }}
      />
    )
  }

  if (!aulaActual) {
    return (
      <p className="py-8 text-center text-sm text-gray-600">
        El grado no tiene aulas en el año lectivo seleccionado.
      </p>
    )
  }

  const grilla = grillaQuery.data
  const detalles = grilla?.detalles ?? []
  const dias = grilla?.dias ?? []
  const bloques = grilla?.bloques ?? []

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

  return (
    <div>
      <style
        dangerouslySetInnerHTML={{
          __html:
            '@media print { body * { visibility: hidden; } #horario-impresion, #horario-impresion * { visibility: visible; } #horario-impresion { position: absolute; left: 0; top: 0; width: 100%; } }',
        }}
      />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-end gap-3">
          {aulas.length > 1 ? (
            <div className="w-64">
              <Select
                label="Aula"
                options={aulas.map((aula) => ({ value: String(aula.id), label: aula.nombre }))}
                value={String(aulaActual.id)}
                onChange={(event) => {
                  setAulaId(Number(event.target.value))
                  setDocenteId(null)
                }}
              />
            </div>
          ) : null}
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
              onChange={(event) => setDocenteId(event.target.value ? Number(event.target.value) : null)}
              disabled={docentes.length === 0}
            />
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={() => window.print()}
          disabled={!grilla?.horario}
        >
          <Printer size={16} /> Imprimir
        </Button>
      </div>

      {!grilla?.horario ? (
        <p className="py-8 text-center text-sm text-gray-600">
          Aún no se ha generado un horario para esta aula.
        </p>
      ) : (
        <div id="horario-impresion" className="rounded-lg border border-gray-100 p-4">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Horario {grilla.horario.tipo} · {aulaActual.nombre}
            </h2>
            <p className="text-xs text-gray-600">
              {anioNombre} · {tipo === 'oficial' ? 'Oficial' : 'Provisional'} ·{' '}
              {grilla.horario.estado}
              {grilla.horario.fecha_generacion
                ? ` · generado el ${grilla.horario.fecha_generacion.slice(0, 10)}`
                : ''}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left text-[12px]">
              <thead>
                <tr className="bg-gray-50">
                  <th className="whitespace-nowrap px-3 py-2 font-semibold text-gray-600">
                    Bloque
                  </th>
                  {dias.map((dia) => (
                    <th
                      key={dia.id}
                      className={`whitespace-nowrap px-3 py-2 text-center font-semibold ${
                        dia.laborable ? 'text-gray-600' : 'text-gray-400'
                      }`}
                    >
                      {dia.nombre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bloques.map((bloque) => (
                  <tr key={bloque.id} className="border-t border-gray-100">
                    <th className="whitespace-nowrap px-3 py-2 text-left align-top font-medium text-gray-900">
                      {bloque.nombre}
                      <span className="block font-normal text-gray-500">
                        {bloque.hora_inicio.slice(0, 5)}–{bloque.hora_fin.slice(0, 5)}
                      </span>
                    </th>
                    {dias.map((dia) => {
                      const detalle = porSlot.get(claveSlot(dia.id, bloque.id))
                      return (
                        <td
                          key={dia.id}
                          className={`min-w-28 border-l border-gray-100 px-2 py-2 align-top ${
                            dia.laborable ? '' : 'bg-gray-50'
                          }`}
                        >
                          {detalle ? (
                            <div title={`${detalle.curso ?? ''} · ${detalle.docente ?? ''}`}>
                              <p className="font-medium text-gray-900">
                                {detalle.curso ?? 'Asignatura'}
                              </p>
                              <p className="mt-0.5 text-[11px] text-gray-600">
                                {detalle.docente ?? 'Sin docente'}
                              </p>
                            </div>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
