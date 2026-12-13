import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { Input } from '@/components/ui/Input'
import { Spinner } from '@/components/ui/Spinner'
import { updateOne } from '@/features/shared/api'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { horarioApi } from './api'
import type { BloqueHorario, CargaAcademica, DiaSemana } from './api'

interface CargaStepProps {
  gradoId: number
  dias: DiaSemana[]
  bloques: BloqueHorario[]
  canEdit: boolean
  onSaved: () => void
}

export function CargaStep({ gradoId, dias, bloques, canEdit, onSaved }: CargaStepProps) {
  const queryClient = useQueryClient()
  const [edits, setEdits] = useState<Record<number, number>>({})

  const cargasQuery = useQuery({
    queryKey: ['horario', 'cargas', gradoId],
    queryFn: () => horarioApi.cargas(gradoId),
  })

  const cargas = cargasQuery.data?.data ?? []

  const guardar = useMutation({
    mutationFn: async (cambios: Array<{ id: number; horas: number }>) => {
      await Promise.all(
        cambios.map((cambio) =>
          updateOne<CargaAcademica>('carga-academica', {
            id: cambio.id,
            horas_semanales: cambio.horas,
          }),
        ),
      )
      return cambios.length
    },
    onSuccess: () => {
      setEdits({})
      void queryClient.invalidateQueries({ queryKey: ['horario', 'cargas', gradoId] })
      onSaved()
    },
  })

  if (cargasQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    )
  }

  if (cargasQuery.error) {
    return <ListError error={cargasQuery.error} onRetry={() => void cargasQuery.refetch()} />
  }

  const horasDe = (carga: CargaAcademica) => edits[carga.id] ?? carga.horas_semanales
  const total = cargas.reduce((suma, carga) => suma + (Number(horasDe(carga)) || 0), 0)
  const capacidad = dias.filter((dia) => dia.laborable).length * bloques.length

  const cambios = cargas
    .filter((carga) => Number(horasDe(carga)) !== Number(carga.horas_semanales))
    .map((carga) => ({ id: carga.id, horas: Number(horasDe(carga)) || 0 }))

  return (
    <div>
      <DataTable
        rows={cargas}
        rowKey={(carga) => carga.id}
        columns={[
          {
            key: 'curso',
            label: 'Asignatura',
            render: (carga) => (
              <span className="font-medium text-gray-900">
                {carga.curso?.nombre ?? `Curso ${carga.curso_id}`}
              </span>
            ),
          },
          {
            key: 'horas_semanales',
            label: 'Horas semanales',
            render: (carga) => (
              <Input
                label={`Horas de ${carga.curso?.nombre ?? carga.curso_id}`}
                labelHidden
                type="number"
                min={0}
                max={60}
                value={String(horasDe(carga))}
                disabled={!canEdit}
                onChange={(event) =>
                  setEdits((prev) => ({
                    ...prev,
                    [carga.id]: Math.max(0, Math.min(60, Number(event.target.value) || 0)),
                  }))
                }
                className="w-24"
              />
            ),
          },
        ]}
        emptyTitle="Sin asignaturas"
        emptyDescription="El grado seleccionado no tiene carga académica registrada."
      />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <p className="text-xs text-gray-600">
          Total del grado: <span className="font-semibold text-gray-900">{total} h</span> · Capacidad
          semanal: <span className="font-semibold text-gray-900">{capacidad} h</span>
          {total > capacidad ? (
            <span className="ml-2 font-medium text-gray-900">La carga supera la capacidad.</span>
          ) : null}
        </p>
        <Button
          onClick={() => guardar.mutate(cambios)}
          disabled={!canEdit || cambios.length === 0 || guardar.isPending}
          loading={guardar.isPending}
        >
          {cambios.length > 0 ? `Guardar carga (${cambios.length})` : 'Guardar carga'}
        </Button>
      </div>

      {guardar.error ? <div className="mt-2"><FormError error={guardar.error} /></div> : null}
    </div>
  )
}
