import { useState } from 'react'
import { Printer } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { AulaSelect } from './AulaSelect'
import { GrillaHorario } from './GrillaHorario'
import { useApiPost } from '@/features/shared/api'
import type { Grilla } from '@/features/shared/api'
import { useAulasGrado } from './api'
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
  const { query: aulasQuery, aulas, aulaActual, selectAula } = useAulasGrado(
    anioId,
    gradoId,
    initialAulaId,
  )
  const [docenteId, setDocenteId] = useState<number | null>(null)

  const grillaQuery = useApiPost<Grilla>(
    '/academico/horario/grilla',
    { anio_lectivo_id: anioId, aula_id: aulaActual?.id, tipo },
    { enabled: Boolean(aulaActual) },
  )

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
    <QueryState queries={[aulasQuery, ...(aulaActual ? [grillaQuery] : [])]}>
      {!aulaActual ? (
        <p className="py-8 text-center text-sm text-gray-600">
          El grado no tiene aulas en el año lectivo seleccionado.
        </p>
      ) : (
        <div>
          <style
            dangerouslySetInnerHTML={{
              __html:
                '@media print { body * { visibility: hidden; } #horario-impresion, #horario-impresion * { visibility: visible; } #horario-impresion { position: absolute; left: 0; top: 0; width: 100%; } }',
            }}
          />

          <div className="mb-4 flex flex-wrap items-end justify-between gap-2 print:hidden">
            <div className="flex flex-wrap items-end gap-2">
              <AulaSelect
                aulas={aulas}
                valueId={aulaActual.id}
                onChange={(id) => {
                  selectAula(id)
                  setDocenteId(null)
                }}
                hideSingle
                className="w-64"
              />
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
                  onChange={(event) =>
                    setDocenteId(event.target.value ? Number(event.target.value) : null)
                  }
                  disabled={docentes.length === 0}
                />
              </div>
            </div>
            <Button variant="secondary" onClick={() => window.print()} disabled={!grilla?.horario}>
              <Printer size={16} /> Imprimir
            </Button>
          </div>

          {!grilla?.horario ? (
            <p className="py-8 text-center text-sm text-gray-600">
              Aún no se ha generado un horario para esta aula.
            </p>
          ) : (
            <div id="horario-impresion" className="p-4">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-gray-900">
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
                  if ((bloque.tipo ?? '').trim().toLowerCase() === 'receso') {
                    return <span className="text-[12px] font-medium text-gray-500">Receso</span>
                  }
                  const detalle = porSlot.get(claveSlot(dia.id, bloque.id))
                  if (!detalle) return <span className="text-gray-300">-</span>
                  return (
                    <div title={`${detalle.curso ?? ''} · ${detalle.docente ?? ''}`}>
                      <p className="font-medium text-gray-900">{detalle.curso ?? 'Asignatura'}</p>
                      <p className="mt-0.5 text-[12px] text-gray-600">
                        {detalle.docente ?? 'Sin docente'}
                      </p>
                    </div>
                  )
                }}
              />
            </div>
          )}
        </div>
      )}
    </QueryState>
  )
}
