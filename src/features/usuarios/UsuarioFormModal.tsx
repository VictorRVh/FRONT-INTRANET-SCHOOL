import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { useRolesSelect } from '@/features/shared/useRolesSelect'
import { fieldErrors } from '@/lib/http'
import { downloadCredentialsPdf } from './credentialsPdf'
import { usuariosApi } from '@/features/shared/api'
import type { UsuarioCompleto, UsuarioFormPayload } from '@/features/shared/api'

interface UsuarioFormModalProps {
  usuario: UsuarioCompleto | null
  onClose: () => void
}

const initialForm: UsuarioFormPayload = {
  rol_id: 0,
  nombres: '',
  apellido_paterno: '',
  apellido_materno: '',
  dni: '',
  email: '',
  password_hash: '',
  telefono: '',
  celular: '',
  direccion: '',
  codigo_modular: '',
  cargo: '',
  colegiatura: '',
  especialidad: '',
  codigo: '',
  fecha_nacimiento: '',
  ocupacion: '',
  activo: true,
  must_change_password: false,
}

function emptyToNull(value: string | null | undefined): string | null {
  if (value == null) return null
  return value.trim() === '' ? null : value.trim()
}

export function UsuarioFormModal({ usuario, onClose }: UsuarioFormModalProps) {
  const queryClient = useQueryClient()
  const rolesQuery = useRolesSelect()
  const [form, setForm] = useState<UsuarioFormPayload>(() =>
    usuario
      ? {
          rol_id: usuario.rol_id,
          nombres: usuario.nombres,
          apellido_paterno: usuario.apellido_paterno ?? '',
          apellido_materno: usuario.apellido_materno ?? '',
          dni: usuario.dni ?? '',
          email: usuario.email ?? '',
          telefono: usuario.telefono ?? '',
          celular: usuario.celular ?? '',
          direccion: usuario.direccion ?? '',
          codigo_modular: usuario.codigo_modular ?? '',
          cargo: usuario.cargo ?? '',
          colegiatura: usuario.colegiatura ?? '',
          especialidad: usuario.especialidad ?? '',
          codigo: usuario.codigo ?? '',
          fecha_nacimiento: usuario.fecha_nacimiento ?? '',
          ocupacion: usuario.ocupacion ?? '',
          activo: usuario.activo,
          must_change_password: usuario.must_change_password ?? false,
        }
      : initialForm,
  )
  const [password, setPassword] = useState('')

  const mutation = useMutation({
    mutationFn: (payload: UsuarioFormPayload) =>
      usuario ? usuariosApi.update(usuario.id, payload) : usuariosApi.store(payload),
    onSuccess: () => {
      if (!usuario && password) {
        const rolNombre =
          rolesQuery.data?.data.find((rol) => rol.id === form.rol_id)?.nombre ?? '—'
        void downloadCredentialsPdf({
          nombres: form.nombres,
          apellidos: `${form.apellido_paterno} ${form.apellido_materno}`.trim(),
          dni: form.dni,
          email: emptyToNull(form.email),
          password,
          rolNombre,
        })
      }
      void queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      onClose()
    },
  })

  const errors = fieldErrors(mutation.error)

  const roleOptions = [
    { value: '', label: 'Selecciona un rol' },
    ...(rolesQuery.data?.data.map((rol) => ({ value: String(rol.id), label: rol.nombre })) ?? []),
  ]

  const selectedSlug =
    rolesQuery.data?.data.find((rol) => rol.id === form.rol_id)?.slug ?? ''

  function set<K extends keyof UsuarioFormPayload>(key: K, value: UsuarioFormPayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.reset()

    const payload: UsuarioFormPayload = {
      ...form,
      email: emptyToNull(form.email),
      telefono: emptyToNull(form.telefono),
      celular: emptyToNull(form.celular),
      direccion: emptyToNull(form.direccion),
      codigo_modular: emptyToNull(form.codigo_modular),
      cargo: emptyToNull(form.cargo),
      colegiatura: emptyToNull(form.colegiatura),
      especialidad: emptyToNull(form.especialidad),
      codigo: emptyToNull(form.codigo),
      fecha_nacimiento: emptyToNull(form.fecha_nacimiento),
      ocupacion: emptyToNull(form.ocupacion),
      dni: (form.dni ?? '').trim(),
    }

    if (!usuario) {
      payload.password_hash = password
      payload.must_change_password = true
    } else if (password !== '') {
      payload.password_hash = password
    } else {
      delete payload.password_hash
    }

    mutation.mutate(payload)
  }

  return (
    <Modal
      open
      title={usuario ? 'Editar usuario' : 'Nuevo usuario'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="usuario-form" loading={mutation.isPending}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="usuario-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError error={mutation.error} />
        {rolesQuery.isError && (
          <p className="text-xs text-gray-700">No se pudieron cargar los roles.</p>
        )}
        <Select
          label="Rol"
          options={roleOptions}
          value={form.rol_id === 0 ? '' : String(form.rol_id)}
          onChange={(event) => set('rol_id', Number(event.target.value))}
          error={errors.rol_id}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nombres"
            value={form.nombres}
            onChange={(event) => set('nombres', event.target.value)}
            error={errors.nombres}
            required
          />
          <Input
            label="DNI"
            value={form.dni}
            onChange={(event) => set('dni', event.target.value)}
            error={errors.dni}
            required
            inputMode="numeric"
            maxLength={20}
          />
          <Input
            label="Apellido paterno"
            value={form.apellido_paterno}
            onChange={(event) => set('apellido_paterno', event.target.value)}
            error={errors.apellido_paterno}
            required
          />
          <Input
            label="Apellido materno"
            value={form.apellido_materno}
            onChange={(event) => set('apellido_materno', event.target.value)}
            error={errors.apellido_materno}
            required
          />
        </div>
        <Input
          label="Correo electrónico (opcional)"
          type="email"
          value={form.email ?? ''}
          onChange={(event) => set('email', event.target.value)}
          error={errors.email}
        />
        <Input
          label={usuario ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password_hash}
          placeholder={usuario ? 'Dejar en blanco para no cambiar' : 'Mínimo 6 caracteres'}
          required={!usuario}
          minLength={usuario ? undefined : 6}
          autoComplete="new-password"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Teléfono"
            value={form.telefono ?? ''}
            onChange={(event) => set('telefono', event.target.value)}
            error={errors.telefono}
          />
          <Input
            label="Celular"
            value={form.celular ?? ''}
            onChange={(event) => set('celular', event.target.value)}
            error={errors.celular}
          />
        </div>
        <Input
          label="Dirección"
          value={form.direccion ?? ''}
          onChange={(event) => set('direccion', event.target.value)}
          error={errors.direccion}
        />

        {selectedSlug === 'docente' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Código modular"
              value={form.codigo_modular ?? ''}
              onChange={(event) => set('codigo_modular', event.target.value)}
              error={errors.codigo_modular}
              required
            />
            <Input
              label="Cargo"
              value={form.cargo ?? ''}
              onChange={(event) => set('cargo', event.target.value)}
              error={errors.cargo}
              required
            />
            <Input
              label="Colegiatura"
              value={form.colegiatura ?? ''}
              onChange={(event) => set('colegiatura', event.target.value)}
              error={errors.colegiatura}
            />
            <Input
              label="Especialidad"
              value={form.especialidad ?? ''}
              onChange={(event) => set('especialidad', event.target.value)}
              error={errors.especialidad}
            />
          </div>
        )}

        {selectedSlug === 'estudiante' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Código"
              value={form.codigo ?? ''}
              onChange={(event) => set('codigo', event.target.value)}
              error={errors.codigo}
              required
            />
            <Input
              label="Fecha de nacimiento"
              type="date"
              value={form.fecha_nacimiento ?? ''}
              onChange={(event) => set('fecha_nacimiento', event.target.value)}
              error={errors.fecha_nacimiento}
              required
            />
          </div>
        )}

        {selectedSlug === 'apoderado' && (
          <Input
            label="Ocupación"
            value={form.ocupacion ?? ''}
            onChange={(event) => set('ocupacion', event.target.value)}
            error={errors.ocupacion}
          />
        )}

        <div className="flex flex-col gap-4 border-t border-gray-100 pt-4">
          <Checkbox
            label="Usuario activo"
            checked={form.activo}
            onChange={(event) => set('activo', event.target.checked)}
          />
          {usuario && (
            <Checkbox
              label="Requerir cambio de contraseña"
              checked={form.must_change_password ?? false}
              onChange={(event) => set('must_change_password', event.target.checked)}
            />
          )}
        </div>
      </form>
    </Modal>
  )
}

