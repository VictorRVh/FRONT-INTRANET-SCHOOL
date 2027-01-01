import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Checkbox } from '@/components/ui/Checkbox'
import { Select } from '@/components/ui/Select'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { FormError } from '@/features/shared/FormError'
import { QueryState } from '@/features/shared/QueryState'
import { horarioApi, useApiList, useApiPost } from '@/features/shared/api'
import type {
  BloqueHorario,
  Curso,
  DiaSemana,
  Disponibilidad,
  Docente,
  OcupacionHorario,
  SlotDisponibilidad,
} from '@/features/shared/api'
import { DisponibilidadGrid } from './DisponibilidadGrid'
import { claveSlot, nombreDocente } from './utils'

interface DisponibilidadStepProps {
  anioId: number
  gradoId: number
  tipo: 'oficial' | 'provisional'
  dias: DiaSemana[]
  bloques: BloqueHorario[]
  canEdit: boolean
  onSaved: () => void
}

type Modo = 'docente' | 'asignatura'

type CursoConArea = Curso & {
  area_academica?: { id?: number; nombre?: string }
}

export function DisponibilidadStep({
  anioId,
  gradoId,
  tipo,
  dias,
  bloques,
  canEdit,
  onSaved,
}: DisponibilidadStepProps) {
  const queryClient = useQueryClient()
  const [modo, setModo] = useState<Modo>('docente')
  const [docenteId, setDocenteId] = useState<number | null>(null)
  const [cursoId, setCursoId] = useState<number | null>(null)

  const docentesQuery = useApiList<Docente>('usuario', {
    sort: 'apellido_paterno',
    fields: [
      { field: 'rol_id', value: 7 },
      { field: 'activo', value: true },
    ],
  })
  const cursosQuery = useApiList<CursoConArea>('curso', {
    sort: 'nombre',
    fields: [
      { field: 'grado_id', value: gradoId },
      { field: 'activo', value: true },
    ],
  })

  const docentes = docentesQuery.data?.data ?? []
  const cursos = cursosQuery.data?.data ?? []
  const docenteActual = docentes.find((item) => item.id === docenteId) ?? docentes[0]
  const cursoActual = cursos.find((item) => item.id === cursoId) ?? cursos[0]

  const disponibilidadDocenteQuery = useApiList<Disponibilidad>(
    'disponibilidad-docente',
    { fields: docenteActual ? [{ field: 'docente_id', value: docenteActual.id }] : [] },
    { enabled: modo === 'docente' && Boolean(docenteActual) },
  )

  const disponibilidadCursoQuery = useApiList<Disponibilidad>(
    'disponibilidad-asignatura',
    { fields: cursoActual ? [{ field: 'curso_id', value: cursoActual.id }] : [] },
    { enabled: modo === 'asignatura' && Boolean(cursoActual) },
  )

  const ocupacionDocenteQuery = useApiPost<OcupacionHorario[]>(
    '/academico/horario/ocupacion-docente',
    {
      anio_lectivo_id: anioId,
      docente_id: docenteActual?.id ?? 0,
      tipo,
    },
    { enabled: modo === 'docente' && Boolean(docenteActual) },
  )
  const ocupacionAsignaturaQuery = useApiPost<OcupacionHorario[]>(
    '/academico/horario/ocupacion-asignatura',
    {
      anio_lectivo_id: anioId,
      curso_id: cursoActual?.id ?? 0,
      tipo,
    },
    { enabled: modo === 'asignatura' && Boolean(cursoActual) },
  )

  const ocupacionActual =
    modo === 'docente' ? ocupacionDocenteQuery : ocupacionAsignaturaQuery
  const ocupados = new Map<string, string>()
  for (const item of ocupacionActual.data ?? []) {
    const clave = claveSlot(item.dia_semana_id, item.bloque_horario_id)
    const etiqueta =
      modo === 'docente'
        ? `${item.curso ?? 'Curso'} · ${item.aula}`
        : `${item.docente ?? 'Sin docente'} · ${item.aula}`
    const previo = ocupados.get(clave)
    ocupados.set(clave, previo ? `${previo} / ${etiqueta}` : etiqueta)
  }

  const guardarDias = useMutation({
    mutationFn: horarioApi.guardarDiasLaborables,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['horario', 'dias'] })
      onSaved()
    },
  })

  function alternarDia(dia: DiaSemana, laborable: boolean) {
    if (!canEdit) return
    const diasActualizados = dias.map((item) =>
      item.id === dia.id ? { ...item, laborable } : item,
    )
    guardarDias.mutate(
      diasActualizados.map((item) => ({ id: item.id, laborable: item.laborable })),
    )
  }

  // Docente y asignatura comparten el mismo flujo: elegir, consultar y guardar la grilla.
  const fuente =
    modo === 'docente'
      ? {
          etiqueta: 'Docente',
          opciones: docentes.map((docente) => ({
            value: String(docente.id),
            label: nombreDocente(docente),
          })),
          actualId: docenteActual?.id ?? null,
          seleccionar: setDocenteId,
          vacio: 'No hay docentes registrados.',
          query: disponibilidadDocenteQuery,
          guardar: (slots: SlotDisponibilidad[]) => {
            if (!docenteActual) throw new Error('Selecciona un docente.')
            return horarioApi.guardarDisponibilidadDocente(docenteActual.id, slots)
          },
          invalidar: ['disponibilidad-docente'],
        }
      : {
          etiqueta: 'Asignatura',
          opciones: cursos.map((curso) => ({
            value: String(curso.id),
            label: curso.area_academica?.nombre
              ? `${curso.nombre} · ${curso.area_academica.nombre}`
              : curso.nombre,
          })),
          actualId: cursoActual?.id ?? null,
          seleccionar: setCursoId,
          vacio: 'El grado no tiene cursos registrados.',
          query: disponibilidadCursoQuery,
          guardar: (slots: SlotDisponibilidad[]) => {
            if (!cursoActual) throw new Error('Selecciona un curso.')
            return horarioApi.guardarDisponibilidadAsignatura(cursoActual.id, slots)
          },
          invalidar: ['disponibilidad-asignatura'],
        }

  return (
    <QueryState queries={[docentesQuery, cursosQuery]}>
      <div className="flex flex-col gap-6">
        <section>
          <p className="mb-2 text-xs font-semibold text-gray-600">Días laborables</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {dias.map((dia) => (
              <Checkbox
                key={dia.id}
                label={dia.nombre}
                checked={dia.laborable}
                disabled={!canEdit || guardarDias.isPending}
                onChange={(event) => alternarDia(dia, event.target.checked)}
              />
            ))}
          </div>
          {guardarDias.error ? <div className="mt-2"><FormError error={guardarDias.error} /></div> : null}
        </section>

        <section>
          <TabNavigation
            items={[
              { id: 'docente', label: 'Docente' },
              { id: 'asignatura', label: 'Asignatura' },
            ]}
            activeId={modo}
            label="Disponibilidad"
            onSelect={(id) => setModo(id as Modo)}
          />

          {fuente.actualId === null ? (
            <p className="py-8 text-center text-sm text-gray-600">{fuente.vacio}</p>
          ) : (
            <>
              <div className="mb-4 w-72">
                <Select
                  label={fuente.etiqueta}
                  options={fuente.opciones}
                  value={String(fuente.actualId)}
                  onChange={(event) => fuente.seleccionar(Number(event.target.value))}
                />
              </div>
              <QueryState queries={[fuente.query, ocupacionActual]}>
                <DisponibilidadGrid
                  key={`${modo}-${fuente.actualId}`}
                  initial={fuente.query.data?.data ?? []}
                  ocupados={ocupados}
                  dias={dias}
                  bloques={bloques}
                  canEdit={canEdit}
                  onSave={fuente.guardar}
                  onSaved={() => {
                    void queryClient.invalidateQueries({ queryKey: fuente.invalidar })
                    onSaved()
                  }}
                />
              </QueryState>
            </>
          )}
        </section>
      </div>
    </QueryState>
  )
}

