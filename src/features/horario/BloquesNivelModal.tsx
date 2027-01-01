import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Copy, Pencil, Plus, Trash } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { CrudFormModal } from '@/features/crud/CrudFormModal'
import { FormError } from '@/features/shared/FormError'
import { QueryState } from '@/features/shared/QueryState'
import { deleteOne, storeOne } from '@/features/shared/api'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import type { BloqueHorario, Nivel } from '@/features/shared/api'
import { bloquesNivelConfig } from './bloquesNivel'
import { useBloquesNivel } from './api'
import { etiquetaTipoBloque } from './utils'

interface BloquesNivelModalProps {
  nivel: string
  niveles: Nivel[]
  onClose: () => void
}

export function BloquesNivelModal({ nivel, niveles, onClose }: BloquesNivelModalProps) {
  const queryClient = useQueryClient()
  // Permite gestionar bloques desde Horario aunque el rol no tenga el menú propio.
  const permisosBloque = useMenuPermissions('/bloque-horario')
  const permisosHorario = useMenuPermissions('/horario')
  const permisos = permisosBloque ?? permisosHorario
  const [nivelSeleccionado, setNivelSeleccionado] = useState(nivel)
  const { query, propios, generales } = useBloquesNivel(nivelSeleccionado)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null)
  const [deleting, setDeleting] = useState<BloqueHorario | null>(null)
  const config = useMemo(() => bloquesNivelConfig(nivelSeleccionado), [nivelSeleccionado])

  function invalidar() {
    void queryClient.invalidateQueries({ queryKey: ['horario', 'bloques'] })
    void queryClient.invalidateQueries({ queryKey: ['bloque-horario'] })
  }

  const copiar = useMutation({
    mutationFn: async () => {
      for (const bloque of generales) {
        await storeOne('bloque-horario', {
          nombre: bloque.nombre,
          hora_inicio: bloque.hora_inicio,
          hora_fin: bloque.hora_fin,
          tipo: bloque.tipo,
          orden: bloque.orden,
          activo: bloque.activo ?? true,
          nivel: nivelSeleccionado,
        })
      }
    },
    onSuccess: invalidar,
  })

  const eliminar = useMutation({
    mutationFn: (id: number) => deleteOne('bloque-horario', id),
    onSuccess: () => {
      invalidar()
      setDeleting(null)
    },
  })

  function abrirFormulario(bloque: BloqueHorario | null) {
    setEditing(
      bloque
        ? {
            ...(bloque as unknown as Record<string, unknown>),
            tipo: (bloque.tipo ?? 'sesion').trim().toLowerCase(),
          }
        : null,
    )
    setFormOpen(true)
  }

  function cerrarFormulario() {
    setFormOpen(false)
    setEditing(null)
    invalidar()
  }

  const columns: DataTableColumn<BloqueHorario>[] = [
    { key: 'nombre', label: 'Bloque' },
    {
      key: 'horario',
      label: 'Horario',
      render: (bloque) => (
        <span>
          {bloque.hora_inicio ? bloque.hora_inicio.slice(0, 5) : '—'}–
          {bloque.hora_fin ? bloque.hora_fin.slice(0, 5) : '—'}
        </span>
      ),
    },
    {
      key: 'tipo',
      label: 'Tipo',
      render: (bloque) => (
        <span
          className={
            etiquetaTipoBloque(bloque) === 'Recreo'
              ? 'rounded-full border border-gray-300 bg-gray-50 px-2 py-0.5 text-[11px] font-semibold text-gray-700'
              : 'text-gray-700'
          }
        >
          {etiquetaTipoBloque(bloque)}
        </span>
      ),
    },
    { key: 'orden', label: 'Orden' },
    {
      key: 'activo',
      label: 'Activo',
      render: (bloque) => (
        <span className={bloque.activo !== false ? 'text-gray-900' : 'text-gray-600'}>
          {bloque.activo !== false ? 'Sí' : 'No'}
        </span>
      ),
    },
  ]

  if (formOpen) {
    return <CrudFormModal config={config} record={editing} onClose={cerrarFormulario} />
  }

  if (deleting) {
    return (
      <ConfirmDialog
        open
        title="Eliminar — bloque de horario"
        message={`¿Seguro que quieres eliminar "${deleting.nombre}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={eliminar.isPending}
        error={eliminar.error}
        onConfirm={() => eliminar.mutate(deleting.id)}
        onCancel={() => {
          eliminar.reset()
          setDeleting(null)
        }}
      />
    )
  }

  const puedeCopiar = propios.length === 0 && generales.length > 0

  return (
    <Modal
      open
      title={`Bloques - ${nivelSeleccionado}`}
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {niveles.length > 0 ? (
          <Select
            label="Nivel"
            options={niveles.map((item) => ({ value: item.nombre, label: item.nombre }))}
            value={nivelSeleccionado}
            onChange={(event) => setNivelSeleccionado(event.target.value)}
          />
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-gray-600">
            {propios.length === 0
              ? generales.length > 0
                ? 'Este nivel aún no tiene bloques propios; se usan los generales.'
                : 'Este nivel aún no tiene bloques propios.'
              : `${propios.length} bloque${propios.length === 1 ? '' : 's'} de ${nivelSeleccionado}.`}
          </p>
          <div className="flex items-center gap-2">
            {puedeCopiar && permisos?.crear ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => copiar.mutate()}
                loading={copiar.isPending}
              >
                <Copy size={14} /> Copiar generales
              </Button>
            ) : null}
            {permisos?.crear ? (
              <Button size="sm" onClick={() => abrirFormulario(null)}>
                <Plus size={14} weight="bold" /> Nuevo
              </Button>
            ) : null}
          </div>
        </div>

        {copiar.error ? <FormError error={copiar.error} /> : null}

        <QueryState queries={[query]}>
          <DataTable
            columns={columns}
            rows={propios}
            rowKey={(bloque) => bloque.id}
            minWidthClassName="min-w-0"
            emptyTitle="Sin bloques del nivel"
            emptyDescription={
              generales.length > 0
                ? 'Copia los bloques generales y edítalos para este nivel.'
                : 'Crea el primer bloque de este nivel.'
            }
            rowActions={
              permisos?.editar || permisos?.eliminar
                ? (bloque) => (
                    <>
                      {permisos?.editar ? (
                        <ActionButton label="Editar" onClick={() => abrirFormulario(bloque)}>
                          <Pencil size={16} />
                        </ActionButton>
                      ) : null}
                      {permisos?.eliminar ? (
                        <ActionButton label="Eliminar" onClick={() => setDeleting(bloque)}>
                          <Trash size={16} />
                        </ActionButton>
                      ) : null}
                    </>
                  )
                : undefined
            }
          />
        </QueryState>
      </div>
    </Modal>
  )
}


