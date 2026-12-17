import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { SignOut } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { FormError } from '@/features/shared/FormError'
import { fieldErrors } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { changePassword } from '@/features/shared/api'

export function ChangePasswordGate() {
  const queryClient = useQueryClient()
  const usuario = useAuthStore((state) => state.usuario)
  const setSession = useAuthStore((state) => state.setSession)
  const clearSession = useAuthStore((state) => state.clearSession)

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [localError, setLocalError] = useState('')

  const mutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      changePassword(currentPassword, newPassword),
    onSuccess: () => {
      if (usuario) {
        setSession({ ...usuario, must_change_password: false })
      }
      void queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })

  const errors = fieldErrors(mutation.error)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError('')
    mutation.reset()

    if (next.length < 6) {
      setLocalError('La nueva contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (next !== confirm) {
      setLocalError('Las contraseñas no coinciden.')
      return
    }

    mutation.mutate({ currentPassword: current, newPassword: next })
  }

  function handleLogout() {
    clearSession()
    void queryClient.clear()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-6">
          <p className="text-sm font-semibold tracking-widest text-gray-900">CRAMER</p>
          <h1 className="mt-6 text-2xl font-semibold text-gray-900">Cambia tu contraseña</h1>
          <p className="mt-1 text-sm text-gray-600">
            Debes definir una contraseña nueva para continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError error={mutation.error} />
          <Input
            label="Contraseña actual"
            type="password"
            autoComplete="current-password"
            required
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            error={errors.password_hash}
          />
          <Input
            label="Nueva contraseña"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="Mínimo 6 caracteres"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            error={errors.new_password_hash}
          />
          <Input
            label="Confirmar contraseña"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            error={localError || undefined}
          />

          <Button type="submit" loading={mutation.isPending} className="mt-2 w-full">
            Guardar contraseña
          </Button>
          <Button type="button" variant="ghost" onClick={handleLogout} className="w-full">
            <SignOut size={16} />
            Cerrar sesión
          </Button>
        </form>
      </Card>
    </main>
  )
}

