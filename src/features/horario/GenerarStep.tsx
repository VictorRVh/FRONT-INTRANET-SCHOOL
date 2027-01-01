import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import { FormError } from '@/features/shared/FormError'
import { QueryState } from '@/features/shared/QueryState'
import { horarioApi, useApiPost } from '@/features/shared/api'
import type { ResultadoGeneracion, Verificacion } from '@/features/shared/api'

interface GenerarStepProps {
  anioId: number
  aulaId: number
  tipo: 'oficial' | 'provisional'
  canEdit: boolean
  onGenerated: (resultado: ResultadoGeneracion) => void
}

function Metrica({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-4">
      <p className="text-[12px] text-gray-600">{label}</p>
      <p className="mt-1 text-base font-semibold text-gray-900">{value}</p>
    </div>
  )
}

export function GenerarStep({ anioId, aulaId, tipo, canEdit, onGenerated }: GenerarStepProps) {
  const [confirmarReemplazo, setConfirmarReemplazo] = useState(false)

  const verificacionQuery = useApiPost<Verificacion>(
    '/academico/horario/verificar',
    { anio_lectivo_id: anioId, aula_id: aulaId },
    { enabled: Boolean(aulaId) },
  )

  const generar = useMutation({
    mutationFn: (reemplazar: boolean) =>
      horarioApi.generar({
        anio_lectivo_id: anioId,
        aula_id: aulaId,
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

  return (
    <>
      <QueryState queries={[verificacionQuery]}>
        {verificacionQuery.data ? (
          <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <Metrica label="Capacidad semanal" value={`${verificacionQuery.data.capacidad} h`} />
                    <Metrica label="Horas registradas" value={`${verificacionQuery.data.total_horas} h`} />
                    <Metrica label="Asignaturas" value={String(verificacionQuery.data.cursos.length)} />
                    <Metrica label="Docentes" value={String(verificacionQuery.data.docentes.length)} />
                  </div>

                  {verificacionQuery.data.problemas.length > 0 ? (
                    <ul className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4">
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
                        render: (curso) => {
                          if (!curso.docente) {
                            return <span className="text-gray-600">Sin docente</span>
                          }
                          const carga = verificacionQuery.data?.docentes.find(
                            (docente) => docente.docente_id === curso.docente_id,
                          )
                          return (
                            <div>
                              <span className="text-gray-700">{curso.docente}</span>
                              {carga ? (
                                <span className="block text-[11px] text-gray-500">
                                  {carga.horas} h en el año · {carga.aulas ?? 0} aula(s)
                                </span>
                              ) : null}
                            </div>
                          )
                        },
                      },
                    ]}
                    emptyTitle="Sin asignaturas"
                    emptyDescription="El grado seleccionado no tiene carga académica registrada."
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-gray-600">
                      {!verificacionQuery.data.completo
                        ? 'Corrige los errores antes de generar el horario.'
                        : verificacionQuery.data.problemas.length > 0
                          ? 'Puedes generar el horario; las advertencias no bloquean la generación.'
                          : 'La carga y los docentes están completos.'}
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
      </QueryState>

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
    </>
  )
}


