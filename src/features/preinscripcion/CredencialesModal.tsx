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
  return (
    <Modal
      open
      title="Cuenta creada — entregar al apoderado"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button onClick={() => abrirCredencialesPdf(credenciales)}>Abrir PDF</Button>
        </>
      }
    >
      <div className="grid gap-3 text-sm">
        {nota && (
          <p className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-zinc-700">
            {nota}
          </p>
        )}
        <dl className="grid gap-2">
          <div className="flex justify-between gap-4 border-t border-black/5 pt-2 first:border-t-0 first:pt-0">
            <dt className="text-zinc-500">Apoderado</dt>
            <dd className="text-right font-medium text-zinc-900">{credenciales.apoderado}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-black/5 pt-2">
            <dt className="text-zinc-500">DNI</dt>
            <dd className="text-right font-medium text-zinc-900">{credenciales.dni}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-black/5 pt-2">
            <dt className="text-zinc-500">Usuario</dt>
            <dd className="text-right font-medium text-zinc-900">{credenciales.usuario}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-black/5 pt-2">
            <dt className="text-zinc-500">Contraseña inicial</dt>
            <dd className="text-right font-mono font-semibold text-zinc-900">
              {credenciales.password}
            </dd>
          </div>
        </dl>
      </div>
    </Modal>
  )
}
