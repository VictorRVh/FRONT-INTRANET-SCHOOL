import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { UsersThree } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { aulaConfig } from '@/features/aula/config'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { grupoConfig } from '@/features/grupo/config'
import { fetchList, viewOne } from '@/features/shared/api'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { calendarioApi } from '@/features/anio-lectivo/calendarioApi'
import { ForbiddenPage } from '@/pages/ForbiddenPage'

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

  const nivelesQuery = useQuery({
    queryKey: ['nivel', 'list'],
    queryFn: () =>
      fetchList<{ id: number; nombre: string }>('nivel', {
        perPage: 100,
        page: 1,
        sort: 'orden',
        direction: 'asc',
        fields: [],
      }),
    enabled: puedeVerAulas && aulaId === null,
  })

  const niveles = nivelesQuery.data?.data ?? []
  const nivelFilter = params.get('nivel') || niveles[0]?.nombre || ''

  function setNivel(nombre: string) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('nivel', nombre)
      next.delete('aula')
      return next
    })
  }

  const aniosData = aniosQuery.data?.data
  // Último año lectivo creado (la lista viene ordenada por id desc).
  const ultimoAnio = aniosData?.[0]

  const aulaConfigFiltrada = useMemo<CrudConfig>(() => {
    const listaAnios = aniosData ?? []
    const ultimo = listaAnios[0]
    return {
      ...aulaConfig,
      rowFilter: (row) => {
        if (!nivelFilter) return true
        const nivel = String(
          (row.grado_area as { nivel?: { nombre?: string } } | undefined)?.nivel?.nombre ?? '',
        )
        return nivel === nivelFilter
      },
      filters: [
        {
          field: 'anio_lectivo_id',
          label: 'Año lectivo',
          defaultValue: ultimo ? String(ultimo.id) : '',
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
  }, [aniosData, nivelFilter])

  const aulaQuery = useQuery({
    queryKey: ['aula', 'view', aulaId],
    queryFn: () => viewOne<{ nombre: string }>('aula', aulaId!),
    enabled: aulaId !== null,
  })

  if (aulaId) {
    if (!puedeVerAulas || !puedeVerCursos) return <ForbiddenPage />

    return (
      <CrudPage
        config={{
          ...grupoConfig,
          title: `Cursos del aula ${aulaQuery.data?.nombre ?? ''}`.trim(),
          fixedFields: { aula_id: aulaId },
        }}
        headerExtra={
          <button
            type="button"
            onClick={() => setParams({ nivel: nivelFilter })}
            className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
          >
            ← Volver a aulas
          </button>
        }
      />
    )
  }

  if (!puedeVerAulas) return <ForbiddenPage />

  return (
    <div>
      <CrudPage
        key={ultimoAnio?.id ?? 'sin-anio'}
        config={aulaConfigFiltrada}
        headerExtra={
          <div className="flex gap-1">
            {niveles.map((nivel) => (
              <button
                key={nivel.id}
                type="button"
                onClick={() => setNivel(nivel.nombre)}
                className={`rounded-none px-3 py-1.5 text-sm font-medium transition-colors ${
                  nivelFilter === nivel.nombre
                    ? 'bg-zinc-900 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                {nivel.nombre}
              </button>
            ))}
          </div>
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
