import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Clock } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { useApiList } from '@/features/shared/api'
import type { AnioLectivoResumen, DiaSemana, Grado, Nivel } from '@/features/shared/api'
import { QueryState } from '@/features/shared/QueryState'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import type { ResultadoGeneracion } from '@/features/shared/api'
import { BloquesNivelModal } from './BloquesNivelModal'
import { DiasSemanaModal } from './DiasSemanaModal'
import { DisponibilidadStep } from './DisponibilidadStep'
import { GenerarStep } from './GenerarStep'
import { HorarioStep } from './HorarioStep'
import { useBloquesNivel } from './api'

const PASOS = [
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
  const permisosBloques = useMenuPermissions('/bloque-horario')
  const puedeVer = (permisosHorario?.ver ?? false) || (permisosAnio?.ver ?? false)
  const canEdit = permisosHorario?.editar ?? false
  const canCreate = permisosHorario?.crear ?? false

  const [paso, setPaso] = useState<PasoId>('disponibilidad')
  const [anioId, setAnioId] = useState<number | null>(null)
  const [tipo, setTipo] = useState<TipoHorario>('oficial')
  const [nivelId, setNivelId] = useState<number | null>(null)
  const [gradoId, setGradoId] = useState<number | null>(null)
  const [resultado, setResultado] = useState<ResultadoGeneracion | null>(null)
  const [aulaGeneradaId, setAulaGeneradaId] = useState<number | null>(null)
  const [bloquesOpen, setBloquesOpen] = useState(false)
  const [diasOpen, setDiasOpen] = useState(false)

  const aniosQuery = useApiList<AnioLectivoResumen>(
    'anio-lectivo',
    { sort: 'id', direction: 'desc' },
    { enabled: puedeVer },
  )
  const nivelesQuery = useApiList<Nivel>('nivel', {}, { enabled: puedeVer })
  const diasQuery = useApiList<DiaSemana>('dia-semana', { sort: 'orden' }, { enabled: puedeVer })

  const anios = aniosQuery.data?.data ?? []
  const niveles = nivelesQuery.data?.data ?? []
  const anioActual = anios.find((anio) => anio.id === anioId) ?? anios.find((anio) => anio.activo) ?? anios[0]
  const nivelActual = niveles.find((nivel) => nivel.id === nivelId) ?? niveles[0]

  const { query: bloquesQuery, bloques } = useBloquesNivel(nivelActual?.nombre, puedeVer)

  const gradosQuery = useApiList<Grado>(
    'grado',
    { fields: nivelActual ? [{ field: 'nivel_id', value: nivelActual.id }] : [] },
    { enabled: puedeVer && Boolean(nivelActual) },
  )

  const grados = gradosQuery.data?.data ?? []
  const gradoActual = grados.find((grado) => grado.id === gradoId) ?? grados[0]

  const dias = diasQuery.data?.data ?? []

  if (!puedeVer) return <ForbiddenPage />

  const pasoIndex = PASOS.findIndex((item) => item.id === paso)

  function limpiarGeneracion() {
    setResultado(null)
    setAulaGeneradaId(null)
  }

  function onGenerated(data: ResultadoGeneracion) {
    setResultado(data)
    setAulaGeneradaId(data.horario.aula?.id ?? null)
    void queryClient.invalidateQueries({ queryKey: ['/academico/horario/grilla'] })
    setPaso('horario')
  }

  return (
    <div>
      <PageHeader
        title="Horario"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setDiasOpen(true)}>
              <Clock size={16} /> Días
            </Button>
            {nivelActual && (permisosBloques?.ver || canEdit || canCreate) ? (
              <Button variant="secondary" onClick={() => setBloquesOpen(true)}>
                <Clock size={16} /> Bloques
              </Button>
            ) : null}
          </div>
        }
      />

      <QueryState queries={[aniosQuery, nivelesQuery, diasQuery, bloquesQuery, ...(nivelActual ? [gradosQuery] : [])]}>
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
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
              <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 text-xs text-gray-700">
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

            {paso === 'disponibilidad' ? (
              <DisponibilidadStep
                gradoId={gradoActual.id}
                dias={dias}
                bloques={bloques}
                canEdit={canEdit}
                onSaved={limpiarGeneracion}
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
      </QueryState>

      {bloquesOpen && nivelActual ? (
        <BloquesNivelModal
          nivel={nivelActual.nombre}
          niveles={niveles}
          onClose={() => setBloquesOpen(false)}
        />
      ) : null}

      {diasOpen ? <DiasSemanaModal onClose={() => setDiasOpen(false)} /> : null}
    </div>
  )
}



