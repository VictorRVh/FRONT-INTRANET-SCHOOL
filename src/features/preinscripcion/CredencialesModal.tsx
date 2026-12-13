import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { abrirCredencialesPdf } from './credencialesPdf'
import type { Credenciales } from './credencialesPdf'

interface CredencialesModalProps {
  credenciales: Credenciales
  nota?: string | null
  onClose: () => void
}

export function CredencialesModal({ credenciales, nota, onClose }: CredencialesModalProps) {
  // Sin password: el apoderado ya tenía cuenta (se reutiliza) y conserva su clave.
  const cuentaNueva = credenciales.password.length > 0

  return (
    <Modal
      open
      title={cuentaNueva ? 'Cuenta creada — entregar al apoderado' : 'Cuenta existente — enlazada'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          {cuentaNueva && (
            <Button onClick={() => void abrirCredencialesPdf(credenciales)}>Abrir PDF</Button>
          )}
        </>
      }
    >
      <div className="grid gap-4 text-sm">
        {nota && (
          <p className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-gray-700">
            {nota}
          </p>
        )}
        <dl className="grid gap-2">
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-2 first:border-t-0 first:pt-0">
            <dt className="text-gray-600">Apoderado</dt>
            <dd className="text-right font-medium text-gray-900">{credenciales.apoderado}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-2">
            <dt className="text-gray-600">DNI</dt>
            <dd className="text-right font-medium text-gray-900">{credenciales.dni}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-2">
            <dt className="text-gray-600">Usuario</dt>
            <dd className="text-right font-medium text-gray-900">{credenciales.usuario}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-2">
            <dt className="text-gray-600">Contraseña inicial</dt>
            <dd className="text-right font-mono font-semibold text-gray-900">
              {cuentaNueva ? credenciales.password : '— conserve la clave actual'}
            </dd>
          </div>
        </dl>
      </div>
    </Modal>
  )
}
