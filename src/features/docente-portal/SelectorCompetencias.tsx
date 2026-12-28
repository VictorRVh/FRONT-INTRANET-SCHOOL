import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type { AjusteProgramacionCompetencia } from '@/features/shared/api'

interface SelectorCompetenciasProps {
  grupoId: number
  periodoId: number
  programaciones: AjusteProgramacionCompetencia[]
  descripcion?: string
  textoBoton?: string
  onSaved?: (mensaje: string) => void
}

/**
 * Selección de competencias de un bimestre. Cada bimestre guarda su propia
 * lista; quitar una competencia no elimina las calificaciones ya registradas.
 */
export function SelectorCompetencias({
  grupoId,
  periodoId,
  programaciones,
  descripcion = 'Marca las competencias que trabajarás en este bimestre. En la tabla de calificaciones solo aparecerán las seleccionadas.',
  textoBoton = 'Guardar y continuar',
  onSaved,
}: SelectorCompetenciasProps) {
  const queryClient = useQueryClient()
  const [seleccion, setSeleccion] = useState<Set<number> | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [confirmarReemplazo, setConfirmarReemplazo] = useState(false)

  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })
  const listaPeriodos = periodos.data ?? []
  const indiceActual = listaPeriodos.findIndex((periodo) => periodo.periodo_id === periodoId)
  const periodoAnterior = indiceActual > 0 ? listaPeriodos[indiceActual - 1] : null

  const ajustesAnterior = useQuery({
    queryKey: ['docente', 'evaluacion-ajustes', grupoId, periodoAnterior?.periodo_id ?? 0],
    queryFn: () => docenteApi.evaluacionAjustes(grupoId, periodoAnterior!.periodo_id),
    enabled: periodoAnterior !== null,
  })
  const anteriorConfigurado =
    ajustesAnterior.data?.programaciones.some((programacion) => programacion.seleccionada) ??
    false

  const seleccionadas =
    seleccion ??
    new Set(
      programaciones
        .filter((programacion) => programacion.seleccionada)
        .map((programacion) => programacion.competencia_id),
    )
  const idsSeleccionados = [...seleccionadas].sort((a, b) => a - b)
  const tieneConfiguracionGuardada = programaciones.some(
    (programacion) => programacion.seleccionada,
  )

  const guardar = useMutation({
    mutationFn: (competenciaIds: number[]) =>
      docenteApi.programacionCompetenciasGuardar({
        grupo_id: grupoId,
        periodo_id: periodoId,
        competencia_ids: competenciaIds,
      }),
    onSuccess: async (_respuesta, competenciaIds) => {
      setSeleccion(new Set(competenciaIds))
      setMensaje('Competencias del bimestre guardadas.')
      onSaved?.('Competencias del bimestre guardadas.')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-ajustes'] }),
        queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] }),
      ])
    },
    onError: (error) =>
      setMensaje(apiErrorMessage(error, 'No se pudieron guardar las competencias.')),
  })

  const copiar = useMutation({
    mutationFn: (sobrescribir: boolean) =>
      docenteApi.evaluacionCopiarConfiguracion({
        grupo_id: grupoId,
        periodo_id: periodoId,
        periodo_origen_id: periodoAnterior!.periodo_id,
        sobrescribir,
      }),
    onSuccess: async () => {
      const confirmacion = `Se copió la configuración de ${periodoAnterior?.nombre ?? 'el bimestre anterior'}.`
      setSeleccion(null)
      setConfirmarReemplazo(false)
      setMensaje(confirmacion)
      onSaved?.(confirmacion)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-ajustes'] }),
        queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] }),
      ])
    },
    onError: (error) =>
      setMensaje(apiErrorMessage(error, 'No se pudo copiar la configuración.')),
  })

  function copiarBimestreAnterior() {
    if (!periodoAnterior || copiar.isPending) return

    if (tieneConfiguracionGuardada) {
      copiar.reset()
      setConfirmarReemplazo(true)
      return
    }

    copiar.mutate(false)
  }

  function alternar(competenciaId: number) {
    const siguiente = new Set(seleccionadas)
    if (siguiente.has(competenciaId)) siguiente.delete(competenciaId)
    else siguiente.add(competenciaId)
    setSeleccion(siguiente)
    setMensaje('')
  }

  if (programaciones.length === 0) {
    return (
      <p className="text-sm text-gray-700">No hay competencias disponibles para este curso.</p>
    )
  }

  const curriculares = programaciones.filter((programacion) => !programacion.es_transversal)
  const transversales = programaciones.filter((programacion) => programacion.es_transversal)

  return (
    <>
      <section className="grid gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="grid gap-1">
        <h3 className="text-sm font-semibold text-gray-900">Competencias del bimestre</h3>
        <p className="max-w-prose text-xs text-gray-700">{descripcion}</p>
      </div>

      {curriculares.length > 0 && (
        <GrupoCompetencias
          titulo="Competencias curriculares"
          programaciones={curriculares}
          seleccionadas={seleccionadas}
          alternar={alternar}
        />
      )}

      {transversales.length > 0 && (
        <GrupoCompetencias
          titulo="Competencias transversales"
          descripcion="Competencias transversales del grado del estudiante."
          programaciones={transversales}
          seleccionadas={seleccionadas}
          alternar={alternar}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-xs text-gray-700">
          {mensaje || (idsSeleccionados.length === 0 ? 'Selecciona al menos una competencia.' : '')}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {periodoAnterior && anteriorConfigurado && (
            <Button
              variant="secondary"
              size="sm"
              loading={copiar.isPending}
              disabled={guardar.isPending}
              onClick={copiarBimestreAnterior}
            >
              Copiar configuración del bimestre anterior
            </Button>
          )}
          <Button
            size="sm"
            loading={guardar.isPending}
            disabled={copiar.isPending || idsSeleccionados.length === 0}
            onClick={() => guardar.mutate(idsSeleccionados)}
          >
            {textoBoton}
          </Button>
        </div>
      </div>
      </section>
      <ConfirmDialog
        open={confirmarReemplazo}
        title="Copiar configuración del bimestre anterior"
        message={`Este bimestre ya tiene competencias configuradas. ¿Deseas reemplazar su configuración por la de ${periodoAnterior?.nombre ?? 'el bimestre anterior'}? Las calificaciones ya registradas no se eliminarán.`}
        confirmLabel="Reemplazar configuración"
        loading={copiar.isPending}
        error={copiar.error}
        onConfirm={() => copiar.mutate(true)}
        onCancel={() => {
          if (copiar.isPending) return
          setConfirmarReemplazo(false)
          copiar.reset()
        }}
      />
    </>
  )
}

function GrupoCompetencias({
  titulo,
  descripcion,
  programaciones,
  seleccionadas,
  alternar,
}: {
  titulo: string
  descripcion?: string
  programaciones: AjusteProgramacionCompetencia[]
  seleccionadas: Set<number>
  alternar: (competenciaId: number) => void
}) {
  return (
    <section className="grid gap-1.5 rounded-md border border-gray-200 bg-white p-2.5">
      <div className="grid gap-0.5">
        <h4 className="text-xs font-semibold text-gray-900">{titulo}</h4>
        {descripcion && <p className="text-xs text-gray-600">{descripcion}</p>}
      </div>
      <div className="grid gap-1">
        {programaciones.map((programacion) => (
          <div key={programacion.competencia_id} className="rounded-md px-1 py-1">
            <Checkbox
              label={programacion.nombre}
              checked={seleccionadas.has(programacion.competencia_id)}
              onChange={() => alternar(programacion.competencia_id)}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
