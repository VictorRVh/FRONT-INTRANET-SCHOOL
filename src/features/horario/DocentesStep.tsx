import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DataTable } from '@/components/ui/DataTable'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { storeOne, updateOne } from '@/features/shared/api'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { horarioApi } from './api'
import type { Grupo } from './api'
import { nombreDocente } from './utils'

interface DocentesStepProps {
  anioId: number
  gradoId: number
  canEdit: boolean
  onSaved: () => void
}

export function DocentesStep({ anioId, gradoId, canEdit, onSaved }: DocentesStepProps) {
  const queryClient = useQueryClient()
  const [aulaId, setAulaId] = useState<number | null>(null)

  const aulasQuery = useQuery({
    queryKey: ['horario', 'aulas', gradoId, anioId],
    queryFn: () => horarioApi.aulas(gradoId, anioId),
  })
  const cargasQuery = useQuery({
    queryKey: ['horario', 'cargas', gradoId],
    queryFn: () => horarioApi.cargas(gradoId),
  })
  const docentesQuery = useQuery({
    queryKey: ['horario', 'docentes'],
    queryFn: horarioApi.docentes,
  })

  const aulas = aulasQuery.data?.data ?? []
  const aulaActual = aulas.find((aula) => aula.id === aulaId) ?? aulas[0]

  const gruposQuery = useQuery({
    queryKey: ['horario', 'grupos', aulaActual?.id],
    queryFn: () => horarioApi.grupos(aulaActual!.id),
    enabled: Boolean(aulaActual),
  })

  const asignar = useMutation({
    mutationFn: async (values: { aulaId: number; cursoId: number; docenteId: number }) => {
      const grupo = (gruposQuery.data?.data ?? []).find((item) => item.curso_id === values.cursoId)
      if (grupo) {
        return updateOne<Grupo>('grupo', { id: grupo.id, docente_id: values.docenteId })
      }
      return storeOne<Grupo>('grupo', {
        aula_id: values.aulaId,
        curso_id: values.cursoId,
        docente_id: values.docenteId,
        estado: 'activo',
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['horario', 'grupos', aulaActual?.id] })
      onSaved()
    },
  })

  if (aulasQuery.isLoading || cargasQuery.isLoading || docentesQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    )
  }

  const error = aulasQuery.error ?? cargasQuery.error ?? docentesQuery.error
  if (error) {
    return (
      <ListError
        error={error}
        onRetry={() => {
          void aulasQuery.refetch()
          void cargasQuery.refetch()
          void docentesQuery.refetch()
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

  const cargas = cargasQuery.data?.data ?? []
  const docentes = docentesQuery.data?.data ?? []
  const grupos = gruposQuery.data?.data ?? []
  const gruposPorCurso = new Map(grupos.map((grupo) => [grupo.curso_id, grupo]))

  const opcionesDocentes = docentes.map((docente) => ({
    value: String(docente.id),
    label: nombreDocente(docente),
  }))

  const asignados = cargas.filter((carga) => gruposPorCurso.get(carga.curso_id)?.docente_id).length

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="w-64">
          <Select
            label="Aula"
            options={aulas.map((aula) => ({
              value: String(aula.id),
              label: aula.nombre,
            }))}
            value={String(aulaActual.id)}
            onChange={(event) => setAulaId(Number(event.target.value))}
            disabled={aulas.length <= 1}
          />
        </div>
        <p className="text-xs text-gray-600">
          {asignados} de {cargas.length} asignaturas con docente
        </p>
      </div>

      {gruposQuery.isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner />
        </div>
      ) : gruposQuery.error ? (
        <ListError error={gruposQuery.error} onRetry={() => void gruposQuery.refetch()} />
      ) : (
        <DataTable
          rows={cargas}
          rowKey={(carga) => carga.id}
          columns={[
            {
              key: 'curso',
              label: 'Asignatura',
              render: (carga) => (
                <span className="font-medium text-gray-900">
                  {carga.curso?.nombre ?? `Curso ${carga.curso_id}`}
                </span>
              ),
            },
            {
              key: 'docente',
              label: 'Docente',
              render: (carga) => {
                const grupo = gruposPorCurso.get(carga.curso_id)
                const options = grupo?.docente_id
                  ? opcionesDocentes
                  : [{ value: '', label: 'Seleccionar docente' }, ...opcionesDocentes]

                return (
                  <Select
                    label={`Docente de ${carga.curso?.nombre ?? carga.curso_id}`}
                    labelHidden
                    options={options}
                    value={grupo?.docente_id ? String(grupo.docente_id) : ''}
                    disabled={!canEdit || asignar.isPending}
                    onChange={(event) => {
                      const docenteId = Number(event.target.value)
                      if (!docenteId) return
                      asignar.mutate({
                        aulaId: aulaActual.id,
                        cursoId: carga.curso_id,
                        docenteId,
                      })
                    }}
                    className="max-w-72"
                  />
                )
              },
            },
          ]}
          emptyTitle="Sin asignaturas"
          emptyDescription="El grado seleccionado no tiene carga académica registrada."
        />
      )}

      {asignar.error ? <div className="mt-3"><FormError error={asignar.error} /></div> : null}
    </div>
  )
}
