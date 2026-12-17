import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { changePassword } from '@/features/shared/api'
import { FormError } from '@/features/shared/FormError'
import { fieldErrors } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { updateProfile } from '@/features/shared/api'
import type { ProfilePayload } from '@/features/shared/api'

function emptyToNull(value: string): string | null {
  return value.trim() === '' ? null : value.trim()
}

export function ProfilePage() {
  const usuario = useAuthStore((state) => state.usuario)
  const setSession = useAuthStore((state) => state.setSession)

  const [form, setForm] = useState<ProfilePayload>(() => ({
    nombres: usuario?.nombres ?? '',
    apellido_paterno: usuario?.apellido_paterno ?? '',
    apellido_materno: usuario?.apellido_materno ?? '',
    dni: usuario?.dni ?? '',
    email: usuario?.email ?? '',
    telefono: usuario?.telefono ?? '',
    celular: usuario?.celular ?? '',
    direccion: usuario?.direccion ?? '',
  }))
  const [profileOk, setProfileOk] = useState(false)

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordOk, setPasswordOk] = useState(false)

  const profileMutation = useMutation({
    mutationFn: (payload: ProfilePayload) => updateProfile(payload),
    onSuccess: (data) => {
      setSession(data)
      setProfileOk(true)
    },
  })

  const passwordMutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      changePassword(currentPassword, newPassword),
    onSuccess: () => {
      setCurrent('')
      setNext('')
      setConfirm('')
      setPasswordOk(true)
    },
  })

  const profileErrors = fieldErrors(profileMutation.error)
  const passwordErrors = fieldErrors(passwordMutation.error)

  if (!usuario) return null

  const iniciales = `${usuario.nombres?.charAt(0) ?? ''}${usuario.apellidos?.charAt(0) ?? ''}`.toUpperCase()

  function set<K extends keyof ProfilePayload>(key: K, value: ProfilePayload[K]) {
    setProfileOk(false)
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileOk(false)
    profileMutation.reset()
    profileMutation.mutate({
      ...form,
      email: emptyToNull(form.email ?? ''),
      telefono: emptyToNull(form.telefono ?? ''),
      celular: emptyToNull(form.celular ?? ''),
      direccion: emptyToNull(form.direccion ?? ''),
      dni: form.dni.trim(),
    })
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordOk(false)
    setPasswordError('')
    passwordMutation.reset()

    if (next.length < 6) {
      setPasswordError('La nueva contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (next !== confirm) {
      setPasswordError('Las contraseñas no coinciden.')
      return
    }

    passwordMutation.mutate({ currentPassword: current, newPassword: next })
  }

  return (
    <div>
      <PageHeader title="Mi perfil" />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-8">
          <div className="mb-6 flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-xl bg-gray-900 text-base font-medium text-white">
              {iniciales || '?'}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-gray-900">
                {usuario.nombres} {usuario.apellidos}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {usuario.rol ? <Badge tone="solid">{usuario.rol.nombre}</Badge> : <Badge>Sin rol</Badge>}
                {usuario.dni && <Badge>DNI {usuario.dni}</Badge>}
              </div>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4">
            <FormError error={profileMutation.error} />
            {profileOk && (
              <p className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700">
                Datos actualizados correctamente.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nombres"
                value={form.nombres}
                onChange={(event) => set('nombres', event.target.value)}
                error={profileErrors.nombres}
                required
              />
              <Input
                label="DNI"
                value={form.dni}
                onChange={(event) => set('dni', event.target.value)}
                error={profileErrors.dni}
                inputMode="numeric"
                maxLength={20}
              />
              <Input
                label="Apellido paterno"
                value={form.apellido_paterno}
                onChange={(event) => set('apellido_paterno', event.target.value)}
                error={profileErrors.apellido_paterno}
              />
              <Input
                label="Apellido materno"
                value={form.apellido_materno}
                onChange={(event) => set('apellido_materno', event.target.value)}
                error={profileErrors.apellido_materno}
              />
            </div>
            <Input
              label="Correo electrónico"
              type="email"
              value={form.email ?? ''}
              onChange={(event) => set('email', event.target.value)}
              error={profileErrors.email}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Teléfono"
                value={form.telefono ?? ''}
                onChange={(event) => set('telefono', event.target.value)}
                error={profileErrors.telefono}
              />
              <Input
                label="Celular"
                value={form.celular ?? ''}
                onChange={(event) => set('celular', event.target.value)}
                error={profileErrors.celular}
              />
            </div>
            <Input
              label="Dirección"
              value={form.direccion ?? ''}
              onChange={(event) => set('direccion', event.target.value)}
              error={profileErrors.direccion}
            />
            <div className="mt-2 flex justify-end">
              <Button type="submit" loading={profileMutation.isPending}>
                Guardar cambios
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6 lg:col-span-4">
          <h2 className="text-base font-semibold text-gray-900">Seguridad</h2>
          <p className="mt-1 text-sm text-gray-600">Cambia tu contraseña de acceso.</p>

          <form onSubmit={handlePasswordSubmit} className="mt-6 flex flex-col gap-4">
            <FormError error={passwordMutation.error} />
            {passwordOk && (
              <p className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700">
                Contraseña actualizada correctamente.
              </p>
            )}
            <Input
              label="Contraseña actual"
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              error={passwordErrors.password_actual}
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
              error={passwordErrors.nueva_password}
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              error={passwordError || undefined}
            />
            <div className="mt-2 flex justify-end">
              <Button type="submit" loading={passwordMutation.isPending}>
                Actualizar contraseña
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}


