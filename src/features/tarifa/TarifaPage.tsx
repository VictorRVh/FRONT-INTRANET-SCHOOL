import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingBlock } from '@/components/ui/LoadingBlock'
import { PageHeader } from '@/components/ui/PageHeader'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { fetchAll } from '@/features/shared/api'
import { ListError } from '@/features/shared/ListError'
import { tarifaConfig } from './config'

interface AnioActivo {
  id: number
  nombre: string
  activo: boolean
}

interface GradoOpcion {
  id: number
  nombre: string
  nivel_id?: number
  orden?: number
}

export function TarifaPage() {
  const aniosQuery = useQuery({
    queryKey: ['anio-lectivo', 'activos'],
    queryFn: async () => {
      const resultado = await fetchAll<AnioActivo>('anio-lectivo', {
        sort: 'id',
        direction: 'desc',
        fields: [{ field: 'activo', value: true }],
      })
      return resultado.data.filter((anio) => anio.activo)
    },
  })

  const gradosQuery = useQuery({
    queryKey: ['grado', 'opciones'],
    queryFn: async () => {
      const resultado = await fetchAll<GradoOpcion>('grado', {
        sort: 'nivel_id',
        direction: 'asc',
      })
      // Primero por nivel (Primaria, luego Secundaria) y dentro de cada nivel por orden.
      return [...resultado.data].sort(
        (a, b) =>
          (a.nivel_id ?? 0) - (b.nivel_id ?? 0) ||
          (a.orden ?? 0) - (b.orden ?? 0) ||
          a.nombre.localeCompare(b.nombre),
      )
    },
  })

  const anios = useMemo(() => aniosQuery.data ?? [], [aniosQuery.data])
  const grados = useMemo(() => gradosQuery.data ?? [], [gradosQuery.data])
  const anioPorDefecto = anios[0]

  const config = useMemo<CrudConfig>(
    () => ({
      ...tarifaConfig,
      fields: tarifaConfig.fields.map((field) =>
        field.name === 'anio_lectivo_id' && anioPorDefecto
          ? { ...field, defaultValue: anioPorDefecto.id }
          : field,
      ),
      filters:
        anios.length > 0
          ? [
              {
                field: 'anio_lectivo_id',
                label: 'Año lectivo',
                containerClassName: 'w-56',
                defaultValue: String(anioPorDefecto?.id ?? ''),
                numeric: true,
                options: anios.map((anio) => ({ value: String(anio.id), label: anio.nombre })),
              },
              {
                field: 'grado_id',
                label: 'Grado',
                containerClassName: 'w-52',
                defaultValue: '',
                numeric: true,
                options: [
                  { value: '', label: 'Todos los grados' },
                  ...grados.map((grado) => ({ value: String(grado.id), label: grado.nombre })),
                ],
              },
            ]
          : [],
    }),
    [anios, anioPorDefecto, grados],
  )

  if (aniosQuery.isLoading || gradosQuery.isLoading) return <LoadingBlock />

  if (aniosQuery.error || gradosQuery.error) {
    return (
      <ListError
        error={aniosQuery.error ?? gradosQuery.error}
        onRetry={() => {
          void aniosQuery.refetch()
          void gradosQuery.refetch()
        }}
      />
    )
  }

  if (anios.length === 0) {
    return (
      <div>
        <PageHeader title={tarifaConfig.title} description={tarifaConfig.description} />
        <EmptyState
          title="Sin años lectivos activos"
          description="Activa un año lectivo para gestionar sus tarifas."
        />
      </div>
    )
  }

  return <CrudPage config={config} />
}
