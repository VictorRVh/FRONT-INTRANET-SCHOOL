import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { periodoConfig } from '@/features/periodo/config'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { CalendarioAnual } from './CalendarioPage'
import { calendarioApi } from './calendarioApi'
import { anioLectivoConfig } from './config'

export function AnioLectivoPage() {
  const [params, setParams] = useSearchParams()

  const puedeVerAnios = useMenuPermissions('/anio-lectivo')?.ver ?? false
  const puedeVerBimestres = useMenuPermissions('/periodo')?.ver ?? false

  const aniosQuery = useQuery({
    queryKey: ['anio-lectivo', 'calendario', 'anios'],
    queryFn: calendarioApi.anios,
    enabled: puedeVerAnios,
  })

  const periodoConfigFiltrado = useMemo<CrudConfig>(
    () => ({
      ...periodoConfig,
      filters: [
        {
          field: 'anio_lectivo_id',
          label: 'Año lectivo',
          options: [
            { value: '', label: 'Todos los años' },
            ...(aniosQuery.data?.data ?? []).map((anio) => ({
              value: String(anio.id),
              label: anio.nombre,
            })),
          ],
        },
      ],
    }),
    [aniosQuery.data],
  )

  if (!puedeVerAnios) return <ForbiddenPage />

  const tabs = [
    { id: 'anios', label: 'Años', visible: true },
    { id: 'periodos', label: 'Periodos', visible: puedeVerBimestres },
    { id: 'calendarizacion', label: 'Calendarización', visible: true },
  ].filter((tab) => tab.visible)

  const requested = params.get('anioTab')
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0]

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1 border-b border-zinc-200 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setParams({ anioTab: tab.id })}
            className={`rounded-none px-3 py-1.5 text-sm font-medium transition-colors ${
              tab.id === active.id
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {active.id === 'calendarizacion' ? (
        <CalendarioAnual />
      ) : active.id === 'periodos' ? (
        <CrudPage config={periodoConfigFiltrado} />
      ) : (
        <CrudPage config={anioLectivoConfig} />
      )}
    </div>
  )
}
