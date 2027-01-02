import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import { Select } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { QueryState } from '@/features/shared/QueryState'
import { horarioApi, useApiPost } from '@/features/shared/api'
import type {
  ResultadoGeneracion,
  ResultadoGeneracionConjunta,
  Verificacion,
  VerificacionConjunta,
} from '@/features/shared/api'

type Alcance = 'seccion' | 'grado' | 'nivel'
type ResultadoGeneracionCompleto = ResultadoGeneracion | ResultadoGeneracionConjunta

interface GenerarStepProps {
  anioId: number
  aulaId: number
  gradoId: number
  gradoNombre: string
  nivelId: number
  nivelNombre: string
  tipo: 'oficial' | 'provisional'
  canEdit: boolean
  onGenerated: (resultado: ResultadoGeneracionCompleto) => void
}

function Metrica({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-4">
      <p className="text-[12px] text-gray-600">{label}</p>
      <p className="mt-1 text-base font-semibold text-gray-900">{value}</p>
    </div>
  )
}

export function GenerarStep({
  anioId,
  aulaId,
  gradoId,
  gradoNombre,
  nivelId,
  nivelNombre,
  tipo,
  canEdit,
  onGenerated,
}: GenerarStepProps) {
  const [alcance, setAlcance] = useState<Alcance>('seccion')
  const [confirmarReemplazo, setConfirmarReemplazo] = useState(false)

  const verificacionSeccionQuery = useApiPost<Verificacion>(
    '/academico/horario/verificar',
    { anio_lectivo_id: anioId, aula_id: aulaId },
    { enabled: Boolean(aulaId) && alcance === 'seccion' },
  )

  const verificacionConjuntoQuery = useApiPost<VerificacionConjunta>(
    '/academico/horario/verificar-conjunto',
    alcance === 'grado'
      ? { anio_lectivo_id: anioId, grado_id: gradoId }
      : { anio_lectivo_id: anioId, nivel_id: nivelId },
    {
      enabled:
        alcance !== 'seccion' &&
        Boolean(anioId) &&
        (alcance === 'grado' ? Boolean(gradoId) : Boolean(nivelId)),
    },
  )

  const generar = useMutation({
    mutationFn: (reemplazar: boolean): Promise<ResultadoGeneracionCompleto> => {
      if (alcance === 'seccion') {
        return horarioApi.generar({
          anio_lectivo_id: anioId,
          aula_id: aulaId,
          tipo,
          reemplazar,
        })
      }

      if (alcance === 'grado') {
        return horarioApi.generarConjunto({
          anio_lectivo_id: anioId,
          grado_id: gradoId,
          tipo,
          reemplazar,
        })
      }

      return horarioApi.generarConjunto({
        anio_lectivo_id: anioId,
        nivel_id: nivelId,
        tipo,
        reemplazar,
      })
    },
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

  const queryActiva =
    alcance === 'seccion' ? verificacionSeccionQuery : verificacionConjuntoQuery
  const verificacionSeccion = verificacionSeccionQuery.data
  const verificacionConjunto = verificacionConjuntoQuery.data

  const datosListos =
    alcance === 'seccion' ? Boolean(verificacionSeccion) : Boolean(verificacionConjunto)

  const diasLaborables =
    alcance === 'seccion'
      ? (verificacionSeccion?.dias_laborables ?? [])
      : (verificacionConjunto?.dias_laborables ?? [])

  const problemas =
    alcance === 'seccion'
      ? (verificacionSeccion?.problemas ?? [])
      : (verificacionConjunto?.problemas ?? [])

  const completo =
    alcance === 'seccion'
      ? (verificacionSeccion?.completo ?? false)
      : (verificacionConjunto?.completo ?? false)

  const mensajeReemplazo =
    alcance === 'seccion'
      ? `Ya existe un horario ${tipo} para esta aula. ¿Deseas reemplazarlo?`
      : `Ya existe horario ${tipo} en una o más secciones de este ${alcance}. ¿Deseas reemplazar todos los horarios del ${alcance}?`

  const etiquetaBoton =
    alcance === 'seccion'
      ? `Generar horario ${tipo}`
      : `Generar horarios ${tipo} del ${alcance}`

  return (
    <>
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Select
          label="Alcance de generación"
          options={[
            { value: 'seccion', label: 'Solo esta sección' },
            {
              value: 'grado',
              label: gradoNombre ? `Todo el grado (${gradoNombre})` : 'Todo el grado',
            },
            {
              value: 'nivel',
              label: nivelNombre ? `Todo el nivel (${nivelNombre})` : 'Todo el nivel',
            },
          ]}
          value={alcance}
          disabled={generar.isPending}
          onChange={(event) => {
            setAlcance(event.target.value as Alcance)
            setConfirmarReemplazo(false)
            generar.reset()
          }}
        />
      </div>

      <QueryState queries={[queryActiva]}>
        {datosListos ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {alcance === 'seccion' && verificacionSeccion ? (
                <>
                  <Metrica label="Capacidad semanal" value={`${verificacionSeccion.capacidad} h`} />
                  <Metrica
                    label="Horas registradas"
                    value={`${verificacionSeccion.total_horas} h`}
                  />
                  <Metrica label="Asignaturas" value={String(verificacionSeccion.cursos.length)} />
                  <Metrica label="Docentes" value={String(verificacionSeccion.docentes.length)} />
                </>
              ) : null}
              {alcance !== 'seccion' && verificacionConjunto ? (
                <>
                  <Metrica
                    label="Capacidad total"
                    value={`${verificacionConjunto.capacidad} h`}
                  />
                  <Metrica
                    label="Horas registradas"
                    value={`${verificacionConjunto.total_horas} h`}
                  />
                  <Metrica label="Asignaturas" value={String(verificacionConjunto.asignaturas)} />
                  <Metrica label="Docentes" value={String(verificacionConjunto.docentes.length)} />
                </>
              ) : null}
            </div>

            <p className="text-xs text-gray-600">
              Días laborables (se configuran en el botón Días):{' '}
              {diasLaborables.length > 0
                ? diasLaborables.map((dia) => dia.nombre).join(', ')
                : 'ninguno'}
            </p>

            {problemas.length > 0 ? (
              <ul className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4">
                {problemas.map((problema, index) => (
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

            {alcance === 'seccion' && verificacionSeccion ? (
              <DataTable
                rows={verificacionSeccion.cursos}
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
                      const carga = verificacionSeccion.docentes.find(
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
            ) : null}

            {alcance !== 'seccion' && verificacionConjunto ? (
              <DataTable
                rows={verificacionConjunto.aulas}
                rowKey={(aula) => aula.aula_id}
                columns={[
                  {
                    key: 'aula',
                    label: 'Sección',
                    render: (aula) => (
                      <div>
                        <span className="font-medium text-gray-900">{aula.aula}</span>
                        <span className="block text-[11px] text-gray-500">
                          {[aula.grado, aula.seccion].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    ),
                  },
                  {
                    key: 'total_horas',
                    label: 'Horas',
                    render: (aula) => `${aula.total_horas} / ${aula.capacidad} h`,
                  },
                  { key: 'asignaturas', label: 'Asignaturas' },
                  {
                    key: 'estado',
                    label: 'Estado',
                    render: (aula) => {
                      if (!aula.completo) {
                        return <span className="text-gray-900">Con errores</span>
                      }
                      if (aula.problemas.length > 0) {
                        return <span className="text-gray-600">Con avisos</span>
                      }
                      return <span className="text-gray-900">Listo</span>
                    },
                  },
                ]}
                emptyTitle="Sin secciones"
                emptyDescription="El alcance seleccionado no tiene secciones activas."
              />
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-col gap-1">
                <p className="text-xs text-gray-600">
                  {!completo
                    ? 'Corrige los errores antes de generar el horario.'
                    : problemas.length > 0
                      ? 'Puedes generar el horario; las advertencias no bloquean la generación.'
                      : 'La carga y los docentes están completos.'}
                </p>
                <p className="text-xs text-gray-600">
                  {alcance === 'seccion'
                    ? 'Se generará el horario de la sección actual.'
                    : `Se generarán los horarios de ${verificacionConjunto?.aulas.length ?? 0} sección(es) del ${alcance} en conjunto.`}
                </p>
              </div>
              <Button
                onClick={() => generar.mutate(false)}
                disabled={!canEdit || !completo || generar.isPending}
                loading={generar.isPending && !confirmarReemplazo}
              >
                {etiquetaBoton}
              </Button>
            </div>

            {generar.error && !confirmarReemplazo ? <FormError error={generar.error} /> : null}
          </div>
        ) : null}
      </QueryState>

      <ConfirmDialog
        open={confirmarReemplazo}
        title="Reemplazar horario"
        message={mensajeReemplazo}
        confirmLabel="Reemplazar"
        loading={generar.isPending}
        error={generar.error}
        onConfirm={() => generar.mutate(true)}
        onCancel={() => setConfirmarReemplazo(false)}
      />
    </>
  )
}
