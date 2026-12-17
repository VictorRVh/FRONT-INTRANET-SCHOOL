import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { apiErrorMessage } from '@/lib/http'
import { formatDate, formatDateTime } from '@/lib/format'
import { usuariosApi } from '@/features/shared/api'
import type { UsuarioCompleto } from '@/features/shared/api'

interface UsuarioDetailModalProps {
  open: boolean
  usuarioId: number | null
  onClose: () => void
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-gray-100 py-4 first:border-t-0">
      <dt className="text-sm text-gray-600">{label}</dt>
      <dd className="text-left text-sm text-gray-900">{value}</dd>
    </div>
  )
}

function extraRows(usuario: UsuarioCompleto): Array<{ label: string; value: ReactNode }> {
  const slug = usuario.rol?.slug ?? ''
  const rows: Array<{ label: string; value: ReactNode }> = [
    { label: 'DNI', value: usuario.dni || '—' },
    { label: 'Correo', value: usuario.email || '—' },
    { label: 'Teléfono', value: usuario.telefono || '—' },
    { label: 'Celular', value: usuario.celular || '—' },
    { label: 'Dirección', value: usuario.direccion || '—' },
  ]

  if (slug === 'docente') {
    rows.push(
      { label: 'Código modular', value: usuario.codigo_modular || '—' },
      { label: 'Cargo', value: usuario.cargo || '—' },
      { label: 'Colegiatura', value: usuario.colegiatura || '—' },
      { label: 'Especialidad', value: usuario.especialidad || '—' },
    )
  }
  if (slug === 'estudiante') {
    rows.push(
      { label: 'Código', value: usuario.codigo || '—' },
      { label: 'Fecha de nacimiento', value: formatDate(usuario.fecha_nacimiento) },
    )
  }
  if (slug === 'apoderado') {
    rows.push({ label: 'Ocupación', value: usuario.ocupacion || '—' })
  }

  return rows
}

export function UsuarioDetailModal({ open, usuarioId, onClose }: UsuarioDetailModalProps) {
  const query = useQuery({
    queryKey: ['usuarios', 'detail', usuarioId],
    queryFn: () => usuariosApi.view(usuarioId as number),
    enabled: open && usuarioId !== null,
  })

  const usuario = query.data

  return (
    <Modal
      open={open}
      title="Detalle de usuario"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      {query.isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner />
        </div>
      ) : query.isError ? (
        <p className="py-4 text-sm text-gray-700">{apiErrorMessage(query.error)}</p>
      ) : usuario ? (
        <dl>
          <Row label="ID" value={usuario.id} />
          <Row
            label="Nombre"
            value={<span className="font-medium">{usuario.nombres} {usuario.apellidos}</span>}
          />
          <Row label="Rol" value={usuario.rol ? <Badge tone="solid">{usuario.rol.nombre}</Badge> : '—'} />
          {extraRows(usuario).map((row) => (
            <Row key={row.label} label={row.label} value={row.value} />
          ))}
          <Row
            label="Estado"
            value={
              <span className="inline-flex flex-wrap items-center justify-end gap-2">
                {usuario.activo ? <Badge tone="solid">Activo</Badge> : <Badge>Inactivo</Badge>}
                {usuario.must_change_password && <Badge>Cambio pendiente</Badge>}
              </span>
            }
          />
          <Row label="Último acceso" value={formatDateTime(usuario.ultimo_acceso)} />
        </dl>
      ) : null}
    </Modal>
  )
}

