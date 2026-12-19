import { useState } from 'react'
import { Receipt } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { ComprobanteModal } from './ComprobanteModal'
import { PagoFormModal } from './PagoFormModal'
import { pagoConfig } from './config'

export function PagoPage() {
  const permisos = useMenuPermissions('/pago')
  const ver = permisos?.ver ?? false
  const [comprobantePagoId, setComprobantePagoId] = useState<number | null>(null)

  if (!ver) return <ForbiddenPage />

  return (
    <div>
      <CrudPage
        config={pagoConfig}
        rowActionPlacement="end"
        renderForm={(record, onClose) => (
          <PagoFormModal
            record={record}
            onClose={onClose}
            onCreated={(pago) => {
              const id = Number(pago.id)
              if (!Number.isNaN(id) && id > 0) setComprobantePagoId(id)
            }}
          />
        )}
        rowAction={(fila) => (
          <ActionButton label="Ver comprobante" onClick={() => setComprobantePagoId(Number(fila.id))}>
            <Receipt size={16} />
          </ActionButton>
        )}
      />

      {comprobantePagoId !== null && (
        <ComprobanteModal
          pagoId={comprobantePagoId}
          onClose={() => setComprobantePagoId(null)}
          puedeEmitir={permisos?.crear ?? false}
        />
      )}
    </div>
  )
}
