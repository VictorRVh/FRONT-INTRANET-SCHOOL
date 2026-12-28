import { useQuery } from '@tanstack/react-query'
import { BookOpen, CaretRight, GraduationCap } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { usePageBack } from '@/components/ui/PageBackContext'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { areaAcademicaConfig } from '@/features/area-academica/config'
import { cursoConfig } from '@/features/curso/config'
import { ListError } from '@/features/shared/ListError'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { institucionApi } from '@/features/shared/api'

/**
 * Configuración de áreas académicas acotada al grado y nivel actuales:
 * la lista y el alta quedan filtradas por nivel tanto en front como en back.
 */
function configAreasDelGrado(gradoId: number, nivelId: number): CrudConfig {
  const fuentes = areaAcademicaConfig.selectSources ?? {}
  return {
    ...areaAcademicaConfig,
    fixedFields: { grado_id: gradoId, nivel_id: nivelId },
    fields: areaAcademicaConfig.fields.map((field) =>
      field.name === 'nivel_id' ? { ...field, defaultValue: nivelId } : field,
    ),
    selectSources: {
      ...fuentes,
      grados: {
        ...fuentes.grados,
        fields: [{ field: 'nivel_id', value: nivelId }],
      },
    },
  }
}

/** Configuración de cursos acotada al área académica, grado y nivel actuales. */
function configCursosDelArea(areaId: number, gradoId: number, nivelId: number): CrudConfig {
  return {
    ...cursoConfig,
    title: 'Cursos del área académica',
    fixedFields: { area_academica_id: areaId, grado_id: gradoId, nivel_id: nivelId },
    fields: cursoConfig.fields.map((field) => {
      if (field.name === 'nivel_id') return { ...field, defaultValue: nivelId }
      if (field.name === 'grado_id') return { ...field, defaultValue: gradoId }
      return field
    }),
  }
}

export function InstitucionPage() {
  const [params, setParams] = useSearchParams()

  const puedeVerNiveles = useMenuPermissions('/nivel')?.ver ?? false
  const puedeVerGrados = useMenuPermissions('/grado')?.ver ?? false
  const puedeVerCursos = useMenuPermissions('/curso')?.ver ?? false

  const nivelId = Number(params.get('nivel')) || null
  const gradoId = Number(params.get('grado')) || null
  const areaId = Number(params.get('area')) || null

  usePageBack(
    gradoId && areaId
      ? {
          label: 'Volver a áreas académicas',
          onClick: () => {
            const siguiente = new URLSearchParams(params)
            siguiente.delete('area')
            setParams(siguiente)
          },
        }
      : null,
  )

  const nivelesQuery = useQuery({
    queryKey: ['institucion', 'niveles'],
    queryFn: institucionApi.niveles,
    enabled: puedeVerNiveles,
  })

  const gradosQuery = useQuery({
    queryKey: ['institucion', 'grados'],
    queryFn: institucionApi.grados,
    enabled: puedeVerGrados,
  })

  const niveles = (nivelesQuery.data?.data ?? []).filter((nivel) => nivel.activo)
  const grados = (gradosQuery.data?.data ?? []).filter((grado) => grado.activo)
  const nivel = niveles.find((item) => item.id === nivelId)
  const gradoActual = grados.find((item) => item.id === gradoId)
  const nivelEfectivo = gradoActual?.nivel_id ?? nivelId

  if (gradoId && areaId && nivelEfectivo) {
    if (!puedeVerCursos) return <ForbiddenPage />

    return (
      <div>
        <CrudPage
          key={`cursos-${areaId}`}
          config={configCursosDelArea(areaId, gradoId, nivelEfectivo)}
        />
      </div>
    )
  }

  if (gradoId && nivelEfectivo) {
    if (!puedeVerCursos) return <ForbiddenPage />

    return (
      <div>
        <CrudPage
          key={`areas-${gradoId}`}
          config={configAreasDelGrado(gradoId, nivelEfectivo)}
          rowAction={(row) => (
            <ActionButton
              label="Mostrar cursos"
              onClick={() => {
                const siguiente = new URLSearchParams(params)
                siguiente.set('area', String(row.id))
                setParams(siguiente)
              }}
            >
              <BookOpen size={16} />
            </ActionButton>
          )}
        />
      </div>
    )
  }

  if (nivelId) {
    if (!puedeVerGrados) return <ForbiddenPage />

    if (gradosQuery.isLoading) {
      return (
        <div className="flex items-center justify-center py-24">
          <Spinner />
        </div>
      )
    }

    if (gradosQuery.error) {
      return <ListError error={gradosQuery.error} onRetry={() => void gradosQuery.refetch()} />
    }

    const gradosNivel = grados.filter((item) => item.nivel_id === nivelId)

    return (
      <div>
        <PageHeader title={nivel?.nombre ?? 'Nivel'} />

        {gradosNivel.length === 0 ? (
          <EmptyState title="Sin grados" description="Este nivel no tiene grados activos." />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {gradosNivel.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setParams({ nivel: String(nivelId), grado: String(item.id) })}
                className="flex items-center justify-between gap-2 rounded-sm border border-gray-100 bg-white px-4 py-4 text-left transition-colors hover:bg-gray-50"
              >
                <span className="text-sm font-medium text-gray-800">{item.nombre}</span>
                <CaretRight size={16} className="shrink-0 text-gray-500" />
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (!puedeVerNiveles) return <ForbiddenPage />

  if (nivelesQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    )
  }

  if (nivelesQuery.error) {
    return <ListError error={nivelesQuery.error} onRetry={() => void nivelesQuery.refetch()} />
  }

  return (
    <div>
      <PageHeader title="Institución" />

      {niveles.length === 0 ? (
        <EmptyState title="Sin niveles" description="No hay niveles educativos activos." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {niveles.map((item) => {
            const count = grados.filter((gradoItem) => gradoItem.nivel_id === item.id).length
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setParams({ nivel: String(item.id) })}
                className="flex items-center gap-4 rounded-sm border border-gray-100 bg-gray-50 p-4 text-left transition-colors hover:bg-gray-100"
              >
                <GraduationCap size={20} className="shrink-0 text-gray-700" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-gray-900">
                    {item.nombre}
                  </span>
                  <span className="text-xs text-gray-600">
                    {count === 1 ? '1 grado' : `${count} grados`}
                  </span>
                </span>
                <CaretRight size={16} className="ml-auto shrink-0 text-gray-500" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

