import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Clock } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { useApiList } from '@/features/shared/api'
import type { AnioLectivoResumen, Aula, DiaSemana, Grado, Nivel } from '@/features/shared/api'
import { QueryState } from '@/features/shared/QueryState'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import type { ResultadoGeneracion, ResultadoGeneracionConjunta } from '@/features/shared/api'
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

const MOTIVOS_PENDIENTE: Record<string, string> = {
  aula_ocupada: 'Aula ocupada por otro curso',
  docente_ocupado: 'Docente ocupado en otra sección',
  docente_no_disponible: 'Docente no disponible',
  curso_no_disponible: 'Bloque no disponible para el curso',
  capacidad: 'Sin bloques disponibles',
}

function etiquetaMotivo(tipo: string): string {
  return MOTIVOS_PENDIENTE[tipo] ?? tipo
}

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
  const [aulaId, setAulaId] = useState<number | null>(null)
  const [resultado, setResultado] = useState<
    ResultadoGeneracion | ResultadoGeneracionConjunta | null
  >(null)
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

  const aulasQuery = useApiList<Aula>(
    'aula',
    {
      sort: 'id',
      fields: [
        { field: 'grado_id', value: gradoActual?.id ?? 0 },
        { field: 'anio_lectivo_id', value: anioActual?.id ?? 0 },
      ],
    },
    { enabled: puedeVer && Boolean(gradoActual) && Boolean(anioActual) },
  )
  const aulas = aulasQuery.data?.data ?? []
  const aulaActual = aulas.find((aula) => aula.id === aulaId) ?? aulas[0] ?? null

  const dias = diasQuery.data?.data ?? []

  if (!puedeVer) return <ForbiddenPage />

  const pasoIndex = PASOS.findIndex((item) => item.id === paso)

  function limpiarGeneracion() {
    setResultado(null)
  }

  function onGenerated(data: ResultadoGeneracion | ResultadoGeneracionConjunta) {
    setResultado(data)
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

      <QueryState
        queries={[
          aniosQuery,
          nivelesQuery,
          diasQuery,
          bloquesQuery,
          ...(nivelActual ? [gradosQuery] : []),
          ...(gradoActual ? [aulasQuery] : []),
        ]}
      >
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Select
            label="Año lectivo"
            options={anios.map((anio) => ({ value: String(anio.id), label: anio.nombre }))}
            value={anioActual ? String(anioActual.id) : ''}
            onChange={(event) => {
              setAnioId(Number(event.target.value))
              setAulaId(null)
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
              setAulaId(null)
              limpiarGeneracion()
            }}
          />
          <Select
            label="Grado"
            options={grados.map((grado) => ({ value: String(grado.id), label: grado.nombre }))}
            value={gradoActual ? String(gradoActual.id) : ''}
            onChange={(event) => {
              setGradoId(Number(event.target.value))
              setAulaId(null)
              limpiarGeneracion()
            }}
            disabled={grados.length === 0}
          />
          <Select
            label="Sección"
            options={aulas.map((aula) => ({
              value: String(aula.id),
              label: aula.seccion?.nombre ?? aula.nombre,
            }))}
            value={aulaActual ? String(aulaActual.id) : ''}
            onChange={(event) => {
              setAulaId(Number(event.target.value))
              limpiarGeneracion()
            }}
            disabled={aulas.length === 0}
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
        ) : !aulaActual ? (
          <EmptyState
            title="Sin secciones"
            description="El grado no tiene secciones (aulas) registradas en el año lectivo seleccionado."
          />
        ) : bloques.length === 0 ? (
          <EmptyState
            title="Sin bloques del nivel"
            description={`El nivel ${nivelActual?.nombre ?? ''} aún no tiene bloques de horario activos. Crea los bloques del nivel para configurar y generar el horario.`}
            action={
              nivelActual && (permisosBloques?.ver || canEdit || canCreate) ? (
                <Button variant="secondary" onClick={() => setBloquesOpen(true)}>
                  <Clock size={16} /> Gestionar bloques
                </Button>
              ) : undefined
            }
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
                {'horarios' in resultado ? (
                  <p className="font-semibold text-gray-900">
                    Generación conjunta por {resultado.alcance} ({resultado.objetivo.nombre}) ·{' '}
                    {resultado.asignados} bloques en {resultado.total_aulas} secciones
                  </p>
                ) : (
                  <p className="font-semibold text-gray-900">
                    Horario {resultado.horario.tipo} generado · {resultado.asignados} bloques
                    asignados
                  </p>
                )}
                {resultado.pendientes.length > 0 ? (
                  <div className="mt-2">
                    <p className="font-semibold text-gray-900">Cursos pendientes</p>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {resultado.pendientes.map((pendiente, index) => (
                        <li key={`${pendiente.aula_id ?? 'seccion'}-${pendiente.curso}-${index}`}>
                          {pendiente.aula ? `${pendiente.aula} · ` : null}
                          <span className="font-medium text-gray-900">{pendiente.curso}</span> (
                          {pendiente.faltan} h sin asignar)
                          {pendiente.motivos && pendiente.motivos.length > 0
                            ? ` · ${pendiente.motivos
                                .map((motivo) => `${etiquetaMotivo(motivo.tipo)} (${motivo.cantidad})`)
                                .join(', ')}`
                            : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {paso === 'disponibilidad' ? (
              <DisponibilidadStep
                anioId={anioActual.id}
                gradoId={gradoActual.id}
                tipo={tipo}
                dias={dias}
                bloques={bloques}
                canEdit={canEdit}
                onSaved={limpiarGeneracion}
              />
            ) : paso === 'generar' ? (
              <GenerarStep
                key={`${anioActual.id}-${aulaActual.id}-${tipo}`}
                anioId={anioActual.id}
                aulaId={aulaActual.id}
                gradoId={gradoActual.id}
                gradoNombre={gradoActual.nombre}
                nivelId={nivelActual?.id ?? 0}
                nivelNombre={nivelActual?.nombre ?? ''}
                tipo={tipo}
                canEdit={canCreate}
                onGenerated={onGenerated}
              />
            ) : (
              <HorarioStep
                key={`${anioActual.id}-${aulaActual.id}-${tipo}`}
                anioId={anioActual.id}
                anioNombre={anioActual.nombre}
                aula={aulaActual}
                tipo={tipo}
                canEdit={canEdit}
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



