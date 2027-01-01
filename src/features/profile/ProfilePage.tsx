import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Trash, UploadSimple } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { changePassword } from '@/features/shared/api'
import { FormError } from '@/features/shared/FormError'
import { apiErrorMessage, assetUrl, fieldErrors } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { removeAvatar, updateProfile, uploadAvatar } from '@/features/shared/api'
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
  const fileRef = useRef<HTMLInputElement>(null)
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    usuario?.avatar_url ? assetUrl(usuario.avatar_url) : null,
  )
  const [avatarError, setAvatarError] = useState('')
  const [avatarOk, setAvatarOk] = useState(false)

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
  const avatarMutation = useMutation({
    mutationFn: () => {
      if (!selectedAvatar) throw new Error('Selecciona una foto.')
      return uploadAvatar(selectedAvatar)
    },
    onSuccess: (data) => {
      setSession(data)
      setSelectedAvatar(null)
      setAvatarPreview(data.avatar_url ? assetUrl(data.avatar_url) : null)
      setAvatarError('')
      setAvatarOk(true)
    },
    onError: (error) => {
      setAvatarOk(false)
      setAvatarError(apiErrorMessage(error, 'No se pudo subir la foto.'))
    },
  })
  const removeAvatarMutation = useMutation({
    mutationFn: removeAvatar,
    onSuccess: (data) => {
      setSession(data)
      setSelectedAvatar(null)
      setAvatarPreview(null)
      setAvatarError('')
      setAvatarOk(true)
    },
    onError: (error) => {
      setAvatarOk(false)
      setAvatarError(apiErrorMessage(error, 'No se pudo eliminar la foto.'))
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

  function seleccionarAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setAvatarOk(false)
    setAvatarError('')

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarError('La foto debe ser JPG, PNG o WebP.')
      event.target.value = ''
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      setAvatarError('La foto no puede superar los 4 MB.')
      event.target.value = ''
      return
    }

    setSelectedAvatar(file)
    const reader = new FileReader()
    reader.onload = () => setAvatarPreview(typeof reader.result === 'string' ? reader.result : null)
    reader.readAsDataURL(file)
  }

  function quitarSeleccionAvatar() {
    setSelectedAvatar(null)
    setAvatarOk(false)
    setAvatarError('')
    setAvatarPreview(usuario?.avatar_url ? assetUrl(usuario.avatar_url) : null)
    if (fileRef.current) fileRef.current.value = ''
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
          <div className="mb-6 grid gap-4 sm:grid-cols-[112px_minmax(0,1fr)]">
            <div className="flex justify-center sm:justify-start">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={`Foto de ${usuario.nombres} ${usuario.apellidos}`}
                  className="size-28 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-28 items-center justify-center rounded-full bg-gray-900 text-xl font-semibold text-white">
                  {iniciales || '?'}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-gray-900">
                {usuario.nombres} {usuario.apellidos}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {usuario.rol ? <Badge tone="solid">{usuario.rol.nombre}</Badge> : <Badge>Sin rol</Badge>}
                {usuario.dni && <Badge>DNI {usuario.dni}</Badge>}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={seleccionarAvatar}
              />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                  disabled={avatarMutation.isPending || removeAvatarMutation.isPending}
                >
                  <UploadSimple size={16} />
                  {avatarPreview ? 'Cambiar foto' : 'Subir foto'}
                </Button>
                {selectedAvatar && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      loading={avatarMutation.isPending}
                      onClick={() => avatarMutation.mutate()}
                    >
                      Guardar foto
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={quitarSeleccionAvatar}
                      disabled={avatarMutation.isPending}
                    >
                      Cancelar
                    </Button>
                  </>
                )}
                {usuario.avatar_url && !selectedAvatar && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    loading={removeAvatarMutation.isPending}
                    onClick={() => removeAvatarMutation.mutate()}
                  >
                    <Trash size={16} />
                    Eliminar
                  </Button>
                )}
              </div>
              {selectedAvatar && (
                <p className="mt-2 text-xs text-gray-600">
                  Foto lista para subir · {selectedAvatar.name}
                </p>
              )}
              {avatarError && (
                <p className="mt-2 text-xs text-gray-700" role="alert">
                  {avatarError}
                </p>
              )}
              {avatarOk && (
                <p className="mt-2 text-xs text-gray-700" role="status">
                  Foto actualizada correctamente.
                </p>
              )}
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


