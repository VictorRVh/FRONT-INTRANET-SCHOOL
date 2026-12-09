import { useMemo, useState } from 'react'
import { CheckCircle, Key, XCircle } from '@phosphor-icons/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { apiErrorMessage, http } from '@/lib/http'
import type { Envelope } from '@/lib/types'
import { preinscripcionConfig } from './config'
import { CredencialesModal } from './CredencialesModal'
import type { Credenciales } from './credencialesPdf'

interface CredencialesState extends Credenciales {
  nota?: string | null
}

export function PreinscripcionPage() {
  const permisos = useMenuPermissions('/preinscripcion')
  const queryClient = useQueryClient()

  const [credenciales, setCredenciales] = useState<CredencialesState | null>(null)
  const [aceptando, setAceptando] = useState<Record<string, unknown> | null>(null)
  const [rechazando, setRechazando] = useState<Record<string, unknown> | null>(null)
  const [motivo, setMotivo] = useState('')
  const [creditError, setCreditError] = useState('')

  const ver = permisos?.ver ?? false

  const config = useMemo(
    () => ({
      ...preinscripcionConfig,
      onCreated: (record: Record<string, unknown>) => {
        const password = record.credencial_password
        if (password) {
          setCredenciales({
            usuario: String(record.credencial_usuario ?? ''),
            password: String(password),
            apoderado: `${record.apoderado_nombres ?? ''} ${record.apoderado_apellidos ?? ''}`.trim(),
            dni: String(record.apoderado_dni ?? ''),
          })
        } else if (record.credencial_nota) {
          setCredenciales({
            usuario: '—',
            password: '—',
            apoderado: `${record.apoderado_nombres ?? ''} ${record.apoderado_apellidos ?? ''}`.trim(),
            dni: String(record.apoderado_dni ?? ''),
            nota: String(record.credencial_nota),
          })
        }
      },
    }),
    [],
  )

  const invalidar = () => {
    void queryClient.invalidateQueries({ queryKey: ['preinscripcion'] })
    void queryClient.invalidateQueries({ queryKey: ['estudiante'] })
  }

  const aceptarMutation = useMutation({
    mutationFn: (id: number) => http.post('/preinscripcion/aceptar', { id }),
    onSuccess: () => {
      invalidar()
      setAceptando(null)
    },
  })

  const rechazarMutation = useMutation({
    mutationFn: ({ id, valor }: { id: number; valor: string }) =>
      http.post('/preinscripcion/rechazar', { id, motivo: valor }),
    onSuccess: () => {
      invalidar()
      setRechazando(null)
      setMotivo('')
    },
  })

  const credencialesMutation = useMutation({
    mutationFn: (id: number) =>
      http.post<
        Envelope<{ usuario: string; password: string; apoderado: string; dni: string }>
      >('/preinscripcion/credenciales', { id }),
    onSuccess: ({ data }) => {
      const resultado = data.data
      setCredenciales({
        usuario: resultado.usuario,
        password: resultado.password,
        apoderado: resultado.apoderado,
        dni: resultado.dni,
            nota: 'La contraseña anterior dejó de funcionar.',
      })
      setCreditError('')
    },
    onError: (err) => setCreditError(apiErrorMessage(err)),
  })

  if (!ver) return <ForbiddenPage />

  return (
    <div className="grid gap-4">
      <CrudPage
        config={config}
        rowAction={(fila) => (
          <>
            <ActionButton
              label="Generar credenciales y PDF"
              onClick={() => credencialesMutation.mutate(Number(fila.id))}
            >
              <Key size={16} />
            </ActionButton>
            {Number(fila.estado) === 1 && (
              <>
                <ActionButton label="Aceptar" onClick={() => setAceptando(fila)}>
                  <CheckCircle size={16} />
                </ActionButton>
                <ActionButton label="Rechazar" onClick={() => setRechazando(fila)}>
                  <XCircle size={16} />
                </ActionButton>
              </>
            )}
          </>
        )}
      />

      {creditError && (
        <p className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
          {creditError}
        </p>
      )}

      {aceptando && (
        <ConfirmDialog
          open
          title="Aceptar preregistro"
          message={`Se generará el estudiante ${String(aceptando.nombres ?? '')} ${String(aceptando.apellidos ?? '')} (DNI ${String(aceptando.dni ?? '')}) con código único y se notificará al apoderado. ¿Continuar?`}
          confirmLabel="Aceptar"
          loading={aceptarMutation.isPending}
          error={aceptarMutation.error ? apiErrorMessage(aceptarMutation.error) : undefined}
          onConfirm={() => aceptarMutation.mutate(Number(aceptando.id))}
          onCancel={() => setAceptando(null)}
        />
      )}

      {rechazando && (
        <Modal
          open
          title="Rechazar preregistro"
          onClose={() => setRechazando(null)}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setRechazando(null)}
                disabled={rechazarMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={() => rechazarMutation.mutate({ id: Number(rechazando.id), valor: motivo })}
                loading={rechazarMutation.isPending}
                disabled={!motivo.trim()}
              >
                Rechazar
              </Button>
            </>
          }
        >
          <div className="grid gap-3">
            {rechazarMutation.error && (
              <p className="text-sm text-zinc-700">{apiErrorMessage(rechazarMutation.error)}</p>
            )}
            <label htmlFor="motivo-rechazo" className="text-xs font-medium text-zinc-600">
              Motivo del rechazo (lo verá el apoderado)
            </label>
            <textarea
              id="motivo-rechazo"
              value={motivo}
              onChange={(event) => setMotivo(event.target.value)}
              maxLength={200}
              rows={3}
              placeholder="ej. Falta comprobante de pago"
              className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-2 focus:outline-offset-1 focus:outline-zinc-400"
            />
          </div>
        </Modal>
      )}

      {credenciales && (
        <CredencialesModal
          credenciales={credenciales}
          nota={credenciales.nota}
          onClose={() => setCredenciales(null)}
        />
      )}
    </div>
  )
}
