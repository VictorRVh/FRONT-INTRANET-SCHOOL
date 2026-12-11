import { useQuery } from '@tanstack/react-query'
import { CaretRight, GraduationCap } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { CrudPage } from '@/features/crud/CrudPage'
import { cursoConfig } from '@/features/curso/config'
import { ListError } from '@/features/shared/ListError'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { institucionApi } from './api'

export function InstitucionPage() {
  const [params, setParams] = useSearchParams()

  const puedeVerNiveles = useMenuPermissions('/nivel')?.ver ?? false
  const puedeVerGrados = useMenuPermissions('/grado')?.ver ?? false
  const puedeVerCursos = useMenuPermissions('/curso')?.ver ?? false

  const nivelId = Number(params.get('nivel')) || null
  const gradoId = Number(params.get('grado')) || null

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

  if (gradoId) {
    if (!puedeVerCursos) return <ForbiddenPage />

    return (
      <div>
        <CrudPage config={{ ...cursoConfig, fixedFields: { grado_id: gradoId } }} />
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
                className="flex items-center justify-between gap-2 rounded-2xl border border-black/5 bg-white px-4 py-3 text-left transition-colors hover:bg-zinc-50"
              >
                <span className="text-sm font-medium text-zinc-800">{item.nombre}</span>
                <CaretRight size={15} className="shrink-0 text-zinc-400" />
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
        <div className="grid gap-3 sm:grid-cols-2">
          {niveles.map((item) => {
            const count = grados.filter((gradoItem) => gradoItem.nivel_id === item.id).length
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setParams({ nivel: String(item.id) })}
                className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white p-4 text-left transition-colors hover:bg-zinc-50"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100">
                  <GraduationCap size={20} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-zinc-900">
                    {item.nombre}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {count === 1 ? '1 grado' : `${count} grados`}
                  </span>
                </span>
                <CaretRight size={15} className="ml-auto shrink-0 text-zinc-400" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
