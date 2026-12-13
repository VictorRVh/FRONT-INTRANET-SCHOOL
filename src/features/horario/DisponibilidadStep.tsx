import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Checkbox } from '@/components/ui/Checkbox'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { horarioApi } from './api'
import type { BloqueHorario, DiaSemana } from './api'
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
  const [cursoId, setCursoId] = useState<number | null>(null)

  const docentesQuery = useQuery({
    queryKey: ['horario', 'docentes'],
    queryFn: horarioApi.docentes,
  })
  const cargasQuery = useQuery({
    queryKey: ['horario', 'cargas', gradoId],
    queryFn: () => horarioApi.cargas(gradoId),
  })

  const docentes = docentesQuery.data?.data ?? []
  const cargas = cargasQuery.data?.data ?? []
  const docenteActual = docentes.find((item) => item.id === docenteId) ?? docentes[0]
  const cursoActual = cargas.find((item) => item.curso_id === cursoId) ?? cargas[0]

  const disponibilidadDocenteQuery = useQuery({
    queryKey: ['horario', 'disponibilidad-docente', docenteActual?.id],
    queryFn: () => horarioApi.disponibilidadDocente(docenteActual!.id),
    enabled: modo === 'docente' && Boolean(docenteActual),
  })

  const disponibilidadCursoQuery = useQuery({
    queryKey: ['horario', 'disponibilidad-asignatura', cursoActual?.curso_id],
    queryFn: () => horarioApi.disponibilidadAsignatura(cursoActual!.curso_id),
    enabled: modo === 'asignatura' && Boolean(cursoActual),
  })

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

  if (docentesQuery.isLoading || cargasQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    )
  }

  const error = docentesQuery.error ?? cargasQuery.error
  if (error) {
    return (
      <ListError
        error={error}
        onRetry={() => {
          void docentesQuery.refetch()
          void cargasQuery.refetch()
        }}
      />
    )
  }

  return (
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

        {modo === 'docente' ? (
          docenteActual ? (
            <>
              <div className="mb-4 w-72">
                <Select
                  label="Docente"
                  options={docentes.map((docente) => ({
                    value: String(docente.id),
                    label: nombreDocente(docente),
                  }))}
                  value={String(docenteActual.id)}
                  onChange={(event) => setDocenteId(Number(event.target.value))}
                />
              </div>
              {disponibilidadDocenteQuery.isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner />
                </div>
              ) : disponibilidadDocenteQuery.error ? (
                <ListError
                  error={disponibilidadDocenteQuery.error}
                  onRetry={() => void disponibilidadDocenteQuery.refetch()}
                />
              ) : (
                <DisponibilidadGrid
                  key={`docente-${docenteActual.id}`}
                  initial={disponibilidadDocenteQuery.data?.data ?? []}
                  dias={dias}
                  bloques={bloques}
                  canEdit={canEdit}
                  onSave={(slots) => horarioApi.guardarDisponibilidadDocente(docenteActual.id, slots)}
                  onSaved={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ['horario', 'disponibilidad-docente', docenteActual.id],
                    })
                    onSaved()
                  }}
                />
              )}
            </>
          ) : (
            <p className="py-8 text-center text-sm text-gray-600">No hay docentes registrados.</p>
          )
        ) : cursoActual ? (
          <>
            <div className="mb-4 w-72">
              <Select
                label="Asignatura"
                options={cargas.map((carga) => ({
                  value: String(carga.curso_id),
                  label: carga.curso?.nombre ?? `Curso ${carga.curso_id}`,
                }))}
                value={String(cursoActual.curso_id)}
                onChange={(event) => setCursoId(Number(event.target.value))}
              />
            </div>
            {disponibilidadCursoQuery.isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Spinner />
              </div>
            ) : disponibilidadCursoQuery.error ? (
              <ListError
                error={disponibilidadCursoQuery.error}
                onRetry={() => void disponibilidadCursoQuery.refetch()}
              />
            ) : (
              <DisponibilidadGrid
                key={`curso-${cursoActual.curso_id}`}
                initial={disponibilidadCursoQuery.data?.data ?? []}
                dias={dias}
                bloques={bloques}
                canEdit={canEdit}
                onSave={(slots) =>
                  horarioApi.guardarDisponibilidadAsignatura(cursoActual.curso_id, slots)
                }
                onSaved={() => {
                  void queryClient.invalidateQueries({
                    queryKey: ['horario', 'disponibilidad-asignatura', cursoActual.curso_id],
                  })
                  onSaved()
                }}
              />
            )}
          </>
        ) : (
          <p className="py-8 text-center text-sm text-gray-600">
            El grado no tiene asignaturas registradas.
          </p>
        )}
      </section>
    </div>
  )
}
