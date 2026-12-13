import { FileText } from '@phosphor-icons/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { preinscripcionConfig } from './config'
import type { ResultadoRegistro } from '@/features/preinscripcion-publica/api'

interface EstadoNavegacion {
  preinscripcionCreada?: ResultadoRegistro
}

/**
 * Bandeja de preinscripciones: búsqueda por DNI o código, 10 por página.
 * El Formulario Único de Matrícula abre el mismo formulario público —como
 * clon nuevo o sobre una solicitud existente— con los pasos finales de
 * secretaría (representante, servicio, voucher) y las acciones Aceptar y
 * Rechazar.
 */
export function PreinscripcionPage() {
  const permisos = useMenuPermissions('/preinscripcion')
  const navigate = useNavigate()
  const location = useLocation()
  const resultado = (location.state as EstadoNavegacion | null)?.preinscripcionCreada

  if (!(permisos?.ver ?? false)) return <ForbiddenPage />

  return (
    <CrudPage
      config={preinscripcionConfig}
      headerExtra={
        <>
          {resultado && (
            <p role="status" className="text-xs font-medium text-gray-700">
              Solicitud enviada · Código {resultado.codigo_solicitud}
            </p>
          )}
          <Button onClick={() => navigate('/preinscripcion/formulario')}>
            <FileText size={16} weight="bold" />
            Formulario Único de Matrícula
          </Button>
        </>
      }
      rowAction={(fila) => (
        <ActionButton
          label="Formulario Único de Matrícula"
          onClick={() => navigate(`/preinscripcion/formulario?id=${String(fila.id)}`)}
        >
          <FileText size={16} />
        </ActionButton>
      )}
    />
  )
}
