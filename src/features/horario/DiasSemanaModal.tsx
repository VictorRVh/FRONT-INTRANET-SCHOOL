import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { CrudFormModal } from '@/features/crud/CrudFormModal'
import { QueryState } from '@/features/shared/QueryState'
import { deleteOne } from '@/features/shared/api'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { diaSemanaConfig } from '@/features/dia-semana/config'
import type { DiaSemana } from './api'
import { useQuery } from '@tanstack/react-query'
import { horarioApi } from './api'

interface DiasSemanaModalProps {
  onClose: () => void
}

export function DiasSemanaModal({ onClose }: DiasSemanaModalProps) {
  const queryClient = useQueryClient()
  const permisosDia = useMenuPermissions('/dia-semana')
  const permisosHorario = useMenuPermissions('/horario')
  const permisos = permisosDia ?? permisosHorario
  const query = useQuery({ queryKey: ['horario', 'dias'], queryFn: horarioApi.dias })
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null)
  const [deleting, setDeleting] = useState<DiaSemana | null>(null)
  const config = useMemo(() => diaSemanaConfig, [])

  function invalidar() {
    void queryClient.invalidateQueries({ queryKey: ['horario', 'dias'] })
    void queryClient.invalidateQueries({ queryKey: ['dia-semana'] })
  }

  const eliminar = useMutation({
    mutationFn: (id: number) => deleteOne('dia-semana', id),
    onSuccess: () => {
      invalidar()
      setDeleting(null)
    },
  })

  function abrirFormulario(dia: DiaSemana | null) {
    setEditing(dia ? (dia as unknown as Record<string, unknown>) : null)
    setFormOpen(true)
  }

  function cerrarFormulario() {
    setFormOpen(false)
    setEditing(null)
    invalidar()
  }

  const columns: DataTableColumn<DiaSemana>[] = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'orden', label: 'Orden' },
    {
      key: 'laborable',
      label: 'Laborable',
      render: (dia) => (
        <span className={dia.laborable ? 'text-gray-900' : 'text-gray-500'}>
          {dia.laborable ? 'Sí' : 'No'}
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
        title="Eliminar — día"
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

  const dias = query.data?.data ?? []

  return (
    <Modal
      open
      title="Días de la semana"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-gray-600">{dias.length} día{dias.length === 1 ? '' : 's'}.</p>
          {permisos?.crear ? (
            <Button size="sm" onClick={() => abrirFormulario(null)}>
              <Plus size={14} weight="bold" /> Nuevo
            </Button>
          ) : null}
        </div>

        <QueryState queries={[query]}>
          <DataTable
            columns={columns}
            rows={dias}
            rowKey={(dia) => dia.id}
            minWidthClassName="min-w-0"
            emptyTitle="Sin días"
            emptyDescription="Crea el primer día."
            rowActions={
              permisos?.editar || permisos?.eliminar
                ? (dia) => (
                    <>
                      {permisos?.editar ? (
                        <ActionButton label="Editar" onClick={() => abrirFormulario(dia)}>
                          <Pencil size={16} />
                        </ActionButton>
                      ) : null}
                      {permisos?.eliminar ? (
                        <ActionButton label="Eliminar" onClick={() => setDeleting(dia)}>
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



