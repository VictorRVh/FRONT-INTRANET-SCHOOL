import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { ListError } from '@/features/shared/ListError'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { horarioApi } from './api'
import type { ResultadoGeneracion } from './api'
import { CargaStep } from './CargaStep'
import { DisponibilidadStep } from './DisponibilidadStep'
import { DocentesStep } from './DocentesStep'
import { GenerarStep } from './GenerarStep'
import { HorarioStep } from './HorarioStep'

const PASOS = [
  { id: 'carga', label: 'Carga académica' },
  { id: 'docentes', label: 'Docentes' },
  { id: 'disponibilidad', label: 'Disponibilidad' },
  { id: 'generar', label: 'Verificar y generar' },
  { id: 'horario', label: 'Horario' },
] as const

type PasoId = (typeof PASOS)[number]['id']
type TipoHorario = 'oficial' | 'provisional'

export function HorarioPage() {
  const queryClient = useQueryClient()
  const permisosHorario = useMenuPermissions('/horario')
  const permisosAnio = useMenuPermissions('/anio-lectivo')
  const puedeVer = (permisosHorario?.ver ?? false) || (permisosAnio?.ver ?? false)
  const canEdit = permisosHorario?.editar ?? false
  const canCreate = permisosHorario?.crear ?? false

  const [paso, setPaso] = useState<PasoId>('carga')
  const [anioId, setAnioId] = useState<number | null>(null)
  const [tipo, setTipo] = useState<TipoHorario>('oficial')
  const [nivelId, setNivelId] = useState<number | null>(null)
  const [gradoId, setGradoId] = useState<number | null>(null)
  const [resultado, setResultado] = useState<ResultadoGeneracion | null>(null)
  const [aulaGeneradaId, setAulaGeneradaId] = useState<number | null>(null)

  const aniosQuery = useQuery({
    queryKey: ['horario', 'anios'],
    queryFn: horarioApi.anios,
    enabled: puedeVer,
  })
  const nivelesQuery = useQuery({
    queryKey: ['horario', 'niveles'],
    queryFn: horarioApi.niveles,
    enabled: puedeVer,
  })
  const diasQuery = useQuery({
    queryKey: ['horario', 'dias'],
    queryFn: horarioApi.dias,
    enabled: puedeVer,
  })
  const bloquesQuery = useQuery({
    queryKey: ['horario', 'bloques'],
    queryFn: horarioApi.bloques,
    enabled: puedeVer,
  })

  const anios = aniosQuery.data?.data ?? []
  const niveles = nivelesQuery.data?.data ?? []
  const anioActual = anios.find((anio) => anio.id === anioId) ?? anios.find((anio) => anio.activo) ?? anios[0]
  const nivelActual = niveles.find((nivel) => nivel.id === nivelId) ?? niveles[0]

  const gradosQuery = useQuery({
    queryKey: ['horario', 'grados', nivelActual?.id],
    queryFn: () => horarioApi.grados(nivelActual!.id),
    enabled: puedeVer && Boolean(nivelActual),
  })

  const grados = gradosQuery.data?.data ?? []
  const gradoActual = grados.find((grado) => grado.id === gradoId) ?? grados[0]

  const dias = diasQuery.data?.data ?? []
  const bloques = bloquesQuery.data?.data ?? []

  if (!puedeVer) return <ForbiddenPage />

  if (aniosQuery.isLoading || nivelesQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    )
  }

  const error = aniosQuery.error ?? nivelesQuery.error ?? diasQuery.error ?? bloquesQuery.error
  if (error) {
    return (
      <ListError
        error={error}
        onRetry={() => {
          void aniosQuery.refetch()
          void nivelesQuery.refetch()
          void diasQuery.refetch()
          void bloquesQuery.refetch()
        }}
      />
    )
  }

  const pasoIndex = PASOS.findIndex((item) => item.id === paso)

  function onSaved() {
    setResultado(null)
  }

  function limpiarGeneracion() {
    setResultado(null)
    setAulaGeneradaId(null)
  }

  function onGenerated(data: ResultadoGeneracion) {
    setResultado(data)
    setAulaGeneradaId(data.horario.aula?.id ?? null)
    void queryClient.invalidateQueries({ queryKey: ['horario', 'grilla'] })
    setPaso('horario')
  }

  return (
    <div>
      <PageHeader title="Horario" />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Select
          label="Año lectivo"
          options={anios.map((anio) => ({ value: String(anio.id), label: anio.nombre }))}
          value={anioActual ? String(anioActual.id) : ''}
          onChange={(event) => {
            setAnioId(Number(event.target.value))
            limpiarGeneracion()
          }}
        />
        <Select
          label="Tipo"
          options={[
            { value: 'oficial', label: 'Oficial' },
            { value: 'provisional', label: 'Provisional' },
          ]}
          value={tipo}
          onChange={(event) => {
            setTipo(event.target.value as TipoHorario)
            limpiarGeneracion()
          }}
        />
        <Select
          label="Nivel"
          options={niveles.map((nivel) => ({ value: String(nivel.id), label: nivel.nombre }))}
          value={nivelActual ? String(nivelActual.id) : ''}
          onChange={(event) => {
            setNivelId(Number(event.target.value))
            setGradoId(null)
            limpiarGeneracion()
          }}
        />
        <Select
          label="Grado"
          options={grados.map((grado) => ({ value: String(grado.id), label: grado.nombre }))}
          value={gradoActual ? String(gradoActual.id) : ''}
          onChange={(event) => {
            setGradoId(Number(event.target.value))
            limpiarGeneracion()
          }}
          disabled={grados.length === 0}
        />
      </div>

      {!anioActual ? (
        <EmptyState
          title="Sin años lectivos"
          description="Crea un año lectivo para configurar su horario."
        />
      ) : !gradoActual ? (
        <EmptyState
          title="Sin grados"
          description="El nivel seleccionado no tiene grados registrados."
        />
      ) : (
        <>
          <TabNavigation
            items={PASOS.map((item) => ({ id: item.id, label: item.label }))}
            activeId={paso}
            label="Pasos del horario"
            onSelect={(id) => setPaso(id as PasoId)}
          />

          {paso === 'horario' && resultado ? (
            <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-700">
              <p className="font-semibold text-gray-900">
                Horario {resultado.horario.tipo} generado · {resultado.asignados} bloques asignados
              </p>
              {resultado.pendientes.length > 0 ? (
                <p className="mt-1">
                  Sin cupo:{' '}
                  {resultado.pendientes
                    .map((pendiente) => `${pendiente.curso} (${pendiente.faltan} h)`)
                    .join(' · ')}
                </p>
              ) : null}
            </div>
          ) : null}

          {paso === 'carga' ? (
            <CargaStep
              gradoId={gradoActual.id}
              dias={dias}
              bloques={bloques}
              canEdit={canEdit}
              onSaved={onSaved}
            />
          ) : paso === 'docentes' ? (
            <DocentesStep
              anioId={anioActual.id}
              gradoId={gradoActual.id}
              canEdit={canEdit}
              onSaved={onSaved}
            />
          ) : paso === 'disponibilidad' ? (
            <DisponibilidadStep
              gradoId={gradoActual.id}
              dias={dias}
              bloques={bloques}
              canEdit={canEdit}
              onSaved={onSaved}
            />
          ) : paso === 'generar' ? (
            <GenerarStep
              anioId={anioActual.id}
              gradoId={gradoActual.id}
              tipo={tipo}
              canEdit={canCreate}
              onGenerated={onGenerated}
            />
          ) : (
            <HorarioStep
              key={`${anioActual.id}-${gradoActual.id}-${tipo}`}
              anioId={anioActual.id}
              anioNombre={anioActual.nombre}
              gradoId={gradoActual.id}
              tipo={tipo}
              initialAulaId={aulaGeneradaId}
            />
          )}

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="secondary"
              onClick={() => setPaso(PASOS[Math.max(0, pasoIndex - 1)].id)}
              disabled={pasoIndex === 0}
            >
              Anterior
            </Button>
            <Button
              onClick={() => setPaso(PASOS[Math.min(PASOS.length - 1, pasoIndex + 1)].id)}
              disabled={pasoIndex === PASOS.length - 1}
            >
              Siguiente
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
