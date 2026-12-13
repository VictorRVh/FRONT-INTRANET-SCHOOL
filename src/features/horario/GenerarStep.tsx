import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { horarioApi } from './api'
import type { ResultadoGeneracion } from './api'

interface GenerarStepProps {
  anioId: number
  gradoId: number
  tipo: 'oficial' | 'provisional'
  canEdit: boolean
  onGenerated: (resultado: ResultadoGeneracion) => void
}

function Metrica({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
      <p className="text-[12px] text-gray-600">{label}</p>
      <p className="mt-1 text-lg font-semibold text-gray-900">{value}</p>
    </div>
  )
}

export function GenerarStep({ anioId, gradoId, tipo, canEdit, onGenerated }: GenerarStepProps) {
  const [aulaId, setAulaId] = useState<number | null>(null)
  const [confirmarReemplazo, setConfirmarReemplazo] = useState(false)

  const aulasQuery = useQuery({
    queryKey: ['horario', 'aulas', gradoId, anioId],
    queryFn: () => horarioApi.aulas(gradoId, anioId),
  })

  const aulas = aulasQuery.data?.data ?? []
  const aulaActual = aulas.find((aula) => aula.id === aulaId) ?? aulas[0]

  const verificacionQuery = useQuery({
    queryKey: ['horario', 'verificar', anioId, aulaActual?.id],
    queryFn: () => horarioApi.verificar(anioId, aulaActual!.id),
    enabled: Boolean(aulaActual),
  })

  const generar = useMutation({
    mutationFn: (reemplazar: boolean) =>
      horarioApi.generar({
        anio_lectivo_id: anioId,
        aula_id: aulaActual!.id,
        tipo,
        reemplazar,
      }),
    onSuccess: (resultado) => {
      setConfirmarReemplazo(false)
      onGenerated(resultado)
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        setConfirmarReemplazo(true)
      }
    },
  })

  if (aulasQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    )
  }

  if (aulasQuery.error) {
    return <ListError error={aulasQuery.error} onRetry={() => void aulasQuery.refetch()} />
  }

  if (!aulaActual) {
    return (
      <p className="py-8 text-center text-sm text-gray-600">
        El grado no tiene aulas en el año lectivo seleccionado.
      </p>
    )
  }

  return (
    <div>
      <div className="mb-4 w-72">
        <Select
          label="Aula"
          options={aulas.map((aula) => ({ value: String(aula.id), label: aula.nombre }))}
          value={String(aulaActual.id)}
          onChange={(event) => setAulaId(Number(event.target.value))}
          disabled={aulas.length <= 1}
        />
      </div>

      {verificacionQuery.isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner />
        </div>
      ) : verificacionQuery.error ? (
        <ListError error={verificacionQuery.error} onRetry={() => void verificacionQuery.refetch()} />
      ) : verificacionQuery.data ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metrica label="Capacidad semanal" value={`${verificacionQuery.data.capacidad} h`} />
            <Metrica label="Horas registradas" value={`${verificacionQuery.data.total_horas} h`} />
            <Metrica label="Asignaturas" value={String(verificacionQuery.data.cursos.length)} />
            <Metrica label="Docentes" value={String(verificacionQuery.data.docentes.length)} />
          </div>

          {verificacionQuery.data.problemas.length > 0 ? (
            <ul className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
              {verificacionQuery.data.problemas.map((problema, index) => (
                <li key={`${problema.tipo}-${index}`} className="flex items-start gap-2 text-xs">
                  <span
                    className={`mt-0.5 inline-flex h-5 shrink-0 items-center rounded-full border px-2 font-semibold ${
                      problema.nivel === 'error'
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-300 bg-white text-gray-700'
                    }`}
                  >
                    {problema.nivel === 'error' ? 'Error' : 'Aviso'}
                  </span>
                  <span className="text-gray-700">{problema.mensaje}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <DataTable
            rows={verificacionQuery.data.cursos}
            rowKey={(curso) => curso.carga_id}
            columns={[
              {
                key: 'curso',
                label: 'Asignatura',
                render: (curso) => (
                  <span className="font-medium text-gray-900">{curso.curso}</span>
                ),
              },
              { key: 'horas_semanales', label: 'Horas' },
              {
                key: 'docente',
                label: 'Docente',
                render: (curso) => (
                  <span className={curso.docente ? 'text-gray-700' : 'text-gray-500'}>
                    {curso.docente ?? 'Sin docente'}
                  </span>
                ),
              },
            ]}
            emptyTitle="Sin asignaturas"
            emptyDescription="El grado seleccionado no tiene carga académica registrada."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-gray-600">
              {verificacionQuery.data.completo
                ? 'La carga y los docentes están completos.'
                : 'Corrige los errores antes de generar el horario.'}
            </p>
            <Button
              onClick={() => generar.mutate(false)}
              disabled={!canEdit || !verificacionQuery.data.completo || generar.isPending}
              loading={generar.isPending && !confirmarReemplazo}
            >
              Generar horario {tipo}
            </Button>
          </div>

          {generar.error && !confirmarReemplazo ? <FormError error={generar.error} /> : null}
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmarReemplazo}
        title="Reemplazar horario"
        message={`Ya existe un horario ${tipo} para esta aula. ¿Deseas reemplazarlo?`}
        confirmLabel="Reemplazar"
        loading={generar.isPending}
        error={generar.error}
        onConfirm={() => generar.mutate(true)}
        onCancel={() => setConfirmarReemplazo(false)}
      />
    </div>
  )
}
