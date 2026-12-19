import { useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Buildings, Pencil, Plus } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingBlock } from '@/components/ui/LoadingBlock'
import { PageHeader } from '@/components/ui/PageHeader'
import { CrudFormModal } from '@/features/crud/CrudFormModal'
import { fetchAll } from '@/features/shared/api'
import { ListError } from '@/features/shared/ListError'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { assetUrl } from '@/lib/http'
import { datosInstitucionConfig } from './config'

export interface DatoInstitucion extends Record<string, unknown> {
  id: number
  ruc?: string | null
  razon_social?: string | null
  nombre_comercial?: string | null
  codigo_modular?: string | null
  direccion?: string | null
  ubigeo?: string | null
  departamento?: string | null
  provincia?: string | null
  distrito?: string | null
  telefono?: string | null
  correo?: string | null
  denominacion_anio?: string | null
  nombre_director?: string | null
  tipo_gestion?: string | null
  resolucion_autorizacion?: string | null
  resolucion_conversion?: string | null
  ugel?: string | null
  drep?: string | null
  logo_url?: string | null
  activo?: boolean
}

/** Campos de la ficha; razón social, nombre comercial, logo, estado y el control
 *  ubigeo (que se desglosa en departamento/provincia/distrito) van aparte. */
const CAMPOS_FICHA = datosInstitucionConfig.fields.filter(
  (field) =>
    field.name !== 'razon_social' &&
    field.name !== 'nombre_comercial' &&
    field.name !== 'logo_url' &&
    field.name !== 'activo' &&
    field.type !== 'ubigeo',
)

const ETIQUETAS_GESTION: Record<string, string> = { publica: 'Pública', privada: 'Privada' }

function DatoFicha({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-gray-600">{label}</dt>
      <dd className="mt-1 text-sm break-words text-gray-900">{children}</dd>
    </div>
  )
}

export function DatosInstitucionPage() {
  const perms = useMenuPermissions(datosInstitucionConfig.ruta)
  const [formOpen, setFormOpen] = useState(false)
  const [failedLogo, setFailedLogo] = useState<string | null>(null)

  const query = useQuery({
    queryKey: [datosInstitucionConfig.queryKey, 'registro'],
    queryFn: () =>
      fetchAll<DatoInstitucion>(datosInstitucionConfig.resource, { sort: 'id', direction: 'asc' }),
  })

  // Solo existe un registro de datos de la institución.
  const registro = query.data?.data[0] ?? null

  const puedeEditar = registro !== null && Boolean(perms?.editar)
  const puedeCrear = registro === null && Boolean(perms?.crear)

  const logoVisible = Boolean(registro?.logo_url) && failedLogo !== registro?.logo_url

  return (
    <div>
      <PageHeader
        title={datosInstitucionConfig.title}
        description={datosInstitucionConfig.description}
        action={
          puedeEditar ? (
            <Button onClick={() => setFormOpen(true)}>
              <Pencil size={16} />
              Editar
            </Button>
          ) : undefined
        }
      />

      <Card className="w-full overflow-hidden">
        {query.isLoading ? (
          <LoadingBlock />
        ) : query.error ? (
          <ListError error={query.error} onRetry={() => void query.refetch()} />
        ) : registro ? (
          <>
            <div className="flex flex-col gap-4 border-b border-line-soft px-6 py-6 sm:flex-row sm:items-center lg:px-8">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line-soft bg-gray-50">
                {logoVisible ? (
                  <img
                    src={assetUrl(registro.logo_url)}
                    alt={`Logo de ${registro.razon_social ?? 'la institución'}`}
                    className="size-full object-contain p-2"
                    onError={() => setFailedLogo(registro.logo_url ?? null)}
                  />
                ) : (
                  <Buildings size={32} className="text-gray-500" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-semibold break-words text-gray-900">
                    {registro.razon_social || 'Institución educativa'}
                  </h2>
                  <Badge tone={registro.activo ? 'solid' : 'neutral'}>
                    {registro.activo ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {registro.nombre_comercial || 'Sin nombre comercial'}
                </p>
              </div>
            </div>

            <dl className="grid gap-x-8 gap-y-6 px-6 py-6 sm:grid-cols-2 lg:grid-cols-3 lg:px-8 xl:grid-cols-4">
              {CAMPOS_FICHA.map((field) => {
                const raw = registro[field.name as keyof DatoInstitucion]
                const value = raw === null || raw === undefined ? '' : String(raw).trim()
                const texto = field.name === 'tipo_gestion' ? (ETIQUETAS_GESTION[value] ?? value) : value
                return (
                  <DatoFicha key={field.name} label={field.label}>
                    {texto || <span className="text-gray-500">-</span>}
                  </DatoFicha>
                )
              })}
            </dl>
          </>
        ) : (
          <EmptyState
            title="Sin datos de la institución"
            description="Registra los datos generales de la institución educativa. Solo existe un registro."
            action={
              puedeCrear ? (
                <Button onClick={() => setFormOpen(true)}>
                  <Plus size={16} weight="bold" />
                  Registrar datos
                </Button>
              ) : undefined
            }
          />
        )}
      </Card>

      {formOpen && (
        <CrudFormModal config={datosInstitucionConfig} record={registro} onClose={() => setFormOpen(false)} />
      )}
    </div>
  )
}
