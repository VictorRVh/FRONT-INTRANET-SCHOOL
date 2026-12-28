import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Checkbox } from '@/components/ui/Checkbox'
import { Select } from '@/components/ui/Select'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { FormError } from '@/features/shared/FormError'
import { QueryState } from '@/features/shared/QueryState'
import { horarioApi, useApiList } from '@/features/shared/api'
import type {
  BloqueHorario,
  CargaAcademica,
  DiaSemana,
  Disponibilidad,
  Docente,
  SlotDisponibilidad,
} from '@/features/shared/api'
import { DisponibilidadGrid } from './DisponibilidadGrid'
import { nombreDocente } from './utils'

interface DisponibilidadStepProps {
  gradoId: number
  dias: DiaSemana[]
  bloques: BloqueHorario[]
  canEdit: boolean
  onSaved: () => void
}

type Modo = 'docente' | 'asignatura'

export function DisponibilidadStep({
  gradoId,
  dias,
  bloques,
  canEdit,
  onSaved,
}: DisponibilidadStepProps) {
  const queryClient = useQueryClient()
  const [modo, setModo] = useState<Modo>('docente')
  const [docenteId, setDocenteId] = useState<number | null>(null)
  const [areaAcademicaId, setAreaAcademicaId] = useState<number | null>(null)

  const docentesQuery = useApiList<Docente>('usuario', {
    sort: 'apellido_paterno',
    fields: [
      { field: 'rol_id', value: 7 },
      { field: 'activo', value: true },
    ],
  })
  const cargasQuery = useApiList<CargaAcademica>('carga-academica', {
    sort: 'area_academica_id',
    fields: [{ field: 'grado_id', value: gradoId }],
  })

  const docentes = docentesQuery.data?.data ?? []
  const cargas = cargasQuery.data?.data ?? []
  const docenteActual = docentes.find((item) => item.id === docenteId) ?? docentes[0]
  const areaActual =
    cargas.find((item) => item.area_academica_id === areaAcademicaId) ?? cargas[0]

  const disponibilidadDocenteQuery = useApiList<Disponibilidad>(
    'disponibilidad-docente',
    { fields: docenteActual ? [{ field: 'docente_id', value: docenteActual.id }] : [] },
    { enabled: modo === 'docente' && Boolean(docenteActual) },
  )

  const disponibilidadCursoQuery = useApiList<Disponibilidad>(
    'disponibilidad-asignatura',
    { fields: areaActual ? [{ field: 'area_academica_id', value: areaActual.area_academica_id }] : [] },
    { enabled: modo === 'asignatura' && Boolean(areaActual) },
  )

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
          opciones: cargas.map((carga) => ({
            value: String(carga.area_academica_id),
            label:
              carga.area_academica?.nombre ?? `Área académica ${carga.area_academica_id}`,
          })),
          actualId: areaActual?.area_academica_id ?? null,
          seleccionar: setAreaAcademicaId,
          vacio: 'El grado no tiene asignaturas registradas.',
          query: disponibilidadCursoQuery,
          guardar: (slots: SlotDisponibilidad[]) => {
            if (!areaActual) throw new Error('Selecciona un área académica.')
            return horarioApi.guardarDisponibilidadAsignatura(areaActual.area_academica_id, slots)
          },
          invalidar: ['disponibilidad-asignatura'],
        }

  return (
    <QueryState queries={[docentesQuery, cargasQuery]}>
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
              <QueryState queries={[fuente.query]}>
                <DisponibilidadGrid
                  key={`${modo}-${fuente.actualId}`}
                  initial={fuente.query.data?.data ?? []}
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

