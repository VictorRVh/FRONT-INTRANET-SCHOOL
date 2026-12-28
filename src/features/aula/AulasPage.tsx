import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { UsersThree } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { usePageBack } from '@/components/ui/PageBackContext'
import { Select } from '@/components/ui/Select'
import { aulaConfig } from '@/features/aula/config'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { grupoConfig } from '@/features/grupo/config'
import { viewOne } from '@/features/shared/api'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { calendarioApi } from '@/features/shared/api'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { useAulaNavigation } from './useAulaNavigation'

interface NivelResumen {
  id: number
  nombre: string
}

/** Nombre del nivel del aula; usa la relación o el `nivel_id` del grado como respaldo. */
function nivelDeAula(row: Record<string, unknown>, niveles: NivelResumen[]): string {
  const grado = row.grado as
    | { nivel_id?: number; nivel?: { nombre?: string } }
    | undefined
  if (grado?.nivel?.nombre) return grado.nivel.nombre
  const nivel = niveles.find((item) => item.id === Number(grado?.nivel_id))
  return nivel?.nombre ?? ''
}

export function AulasPage() {
  const [params, setParams] = useSearchParams()
  const aulaId = Number(params.get('aula')) || null

  const puedeVerAulas = useMenuPermissions('/aula')?.ver ?? false
  const puedeVerCursos = useMenuPermissions('/grupo')?.ver ?? false

  const aniosQuery = useQuery({
    queryKey: ['anio-lectivo', 'calendario', 'anios'],
    queryFn: calendarioApi.anios,
    enabled: puedeVerAulas && aulaId === null,
  })

  const aulaNavigation = useAulaNavigation(puedeVerAulas && aulaId === null)
  const niveles = aulaNavigation.niveles
  const nivelFilter = aulaNavigation.activeId
  usePageBack(
    aulaId
      ? { label: 'Volver a aulas', onClick: () => setParams({ nivel: nivelFilter }) }
      : null,
  )

  const aniosData = aniosQuery.data?.data
  // Año lectivo activo; si ninguno está marcado, el más reciente por nombre.
  const anioVigente = useMemo(() => {
    const listaAnios = aniosData ?? []
    return (
      listaAnios.find((anio) => anio.activo) ??
      [...listaAnios].sort((a, b) => b.nombre.localeCompare(a.nombre))[0]
    )
  }, [aniosData])

  const aulaConfigFiltrada = useMemo<CrudConfig>(() => {
    const listaAnios = aniosData ?? []
    const nivelActual = niveles.find((nivel) => nivel.nombre === nivelFilter)
    return {
      ...aulaConfig,
      fields: aulaConfig.fields.map((field) => {
        if (field.name === 'anio_lectivo_id' && anioVigente) {
          return { ...field, defaultValue: anioVigente.id }
        }
        if (field.name === 'nivel_id' && nivelActual) {
          return { ...field, defaultValue: nivelActual.id }
        }
        return field
      }),
      rowFilter: (row) => {
        if (!nivelFilter) return true
        return nivelDeAula(row, niveles) === nivelFilter
      },
      filters: [
        {
          field: 'anio_lectivo_id',
          label: 'Año lectivo',
          defaultValue: anioVigente ? String(anioVigente.id) : '',
          options: [
            { value: '', label: 'Todos los años' },
            ...listaAnios.map((anio) => ({
              value: String(anio.id),
              label: anio.nombre,
            })),
          ],
        },
      ],
    }
  }, [aniosData, anioVigente, nivelFilter, niveles])

  const aulaQuery = useQuery({
    queryKey: ['aula', 'view', aulaId],
    queryFn: () =>
      viewOne<{
        nombre?: string
        grado_id?: number
        grado?: { nombre?: string }
        seccion?: { nombre?: string }
      }>('aula', aulaId!),
    enabled: aulaId !== null,
  })

  const aulaDetalle = aulaQuery.data
  const aulaEtiqueta =
    [aulaDetalle?.grado?.nombre, aulaDetalle?.seccion?.nombre].filter(Boolean).join(' ') ||
    aulaDetalle?.nombre ||
    ''

  if (aulaId) {
    if (!puedeVerAulas || !puedeVerCursos) return <ForbiddenPage />

    return (
      <CrudPage
        config={{
          ...grupoConfig,
          title: `Cursos del aula ${aulaEtiqueta}`.trim(),
          fixedFields: { aula_id: aulaId },
          selectSources: {
            ...grupoConfig.selectSources,
            cursos: {
              resource: 'curso',
              labelField: ['area_academica.grado.nombre', 'area_academica.nombre', 'nombre'],
              sort: 'nombre',
              fields: aulaDetalle?.grado_id
                ? [{ field: 'grado_id', value: aulaDetalle.grado_id }]
                : [],
            },
          },
        }}
      />
    )
  }

  if (!puedeVerAulas) return <ForbiddenPage />

  return (
    <div>
      <CrudPage
        key={anioVigente?.id ?? 'sin-anio'}
        config={aulaConfigFiltrada}
        headerExtra={
          <Select
            label="Nivel"
            labelHidden
            containerClassName="w-40"
            value={nivelFilter}
            disabled={aulaNavigation.tabs.length === 0}
            onChange={(event) => aulaNavigation.selectTab(event.target.value)}
            options={aulaNavigation.tabs.map((tab) => ({
              value: tab.id,
              label: tab.label,
            }))}
          />
        }
        rowAction={
          puedeVerCursos
            ? (row) => (
                <ActionButton
                  label="Ver cursos"
                  onClick={() => setParams({ aula: String(row.id), nivel: nivelFilter })}
                >
                  <UsersThree size={16} />
                </ActionButton>
              )
            : undefined
        }
      />
    </div>
  )
}

