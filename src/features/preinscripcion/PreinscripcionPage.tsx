import { FileText } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { preinscripcionConfig } from './config'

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

  if (!(permisos?.ver ?? false)) return <ForbiddenPage />

  return (
    <CrudPage
      config={preinscripcionConfig}
      headerExtra={
        <Button onClick={() => navigate('/preinscripcion/formulario')}>
          <FileText size={16} weight="bold" />
          Formulario Único de Matrícula
        </Button>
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
