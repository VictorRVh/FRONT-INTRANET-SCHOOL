import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import type { SelectOption } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { fetchList, storeOne, updateOne } from '@/features/shared/api'

interface TrasladoModalProps {
  matricula: Record<string, unknown>
  onClose: () => void
}

function hoy(): string {
  return new Date().toISOString().slice(0, 10)
}

export function TrasladoModal({ matricula, onClose }: TrasladoModalProps) {
  const queryClient = useQueryClient()
  const matriculaId = Number(matricula.id)
  const aulaActualId = Number(matricula.aula_id)

  const [tipo, setTipo] = useState<'interno' | 'externo'>('interno')
  const [aulaDestino, setAulaDestino] = useState('')
  const [motivo, setMotivo] = useState('')
  const [fecha, setFecha] = useState(hoy())
  const [localError, setLocalError] = useState('')

  const tiposQuery = useQuery({
    queryKey: ['tipo-movimiento-matricula', 'traslado'],
    queryFn: () =>
      fetchList<{ id: number; nombre: string }>('tipo-movimiento-matricula', {
        perPage: 100,
        page: 1,
        sort: 'id',
        direction: 'asc',
        fields: [],
      }),
  })

  const aulasQuery = useQuery({
    queryKey: ['aula', 'traslado'],
    queryFn: () =>
      fetchList<{ id: number; nombre: string; grado_area?: { nombre?: string } }>('aula', {
        perPage: 100,
        page: 1,
        sort: 'nombre',
        direction: 'asc',
        fields: [],
      }),
  })

  const aulaOpciones: SelectOption[] = (aulasQuery.data?.data ?? [])
    .filter((aula) => aula.id !== aulaActualId)
    .map((aula) => ({
      value: String(aula.id),
      label: aula.grado_area?.nombre ? `${aula.nombre} — ${aula.grado_area.nombre}` : aula.nombre,
    }))

  const mutation = useMutation({
    mutationFn: async () => {
      const tipos = tiposQuery.data?.data ?? []
      const nombreTipo = tipo === 'interno' ? 'Traslado interno' : 'Traslado externo'
      const tipoMovimiento = tipos.find((item) => item.nombre === nombreTipo)
      if (!tipoMovimiento) throw new Error('Tipo de movimiento no disponible')

      if (tipo === 'interno') {
        await updateOne('matricula', { id: matriculaId, aula_id: Number(aulaDestino) })
        await storeOne('historial-matricula', {
          matricula_id: matriculaId,
          tipo_movimiento_id: tipoMovimiento.id,
          fecha_movimiento: fecha,
          aula_origen_id: aulaActualId,
          aula_destino_id: Number(aulaDestino),
          motivo: motivo || 'Traslado interno de aula',
        })
      } else {
        await storeOne('historial-matricula', {
          matricula_id: matriculaId,
          tipo_movimiento_id: tipoMovimiento.id,
          fecha_movimiento: fecha,
          aula_origen_id: aulaActualId,
          motivo: motivo || 'Traslado a otro establecimiento',
        })
        await updateOne('matricula', { id: matriculaId, activo: false })
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matricula'] })
      void queryClient.invalidateQueries({ queryKey: ['historial-matricula'] })
      onClose()
    },
  })

  function handleSubmit() {
    setLocalError('')
    if (tipo === 'interno' && !aulaDestino) {
      setLocalError('Selecciona el aula de destino.')
      return
    }
    if (tipo === 'externo' && !motivo.trim()) {
      setLocalError('Indica el colegio de destino o el motivo del traslado.')
      return
    }
    mutation.mutate()
  }

  return (
    <Modal
      open
      title="Trasladar estudiante"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} loading={mutation.isPending}>
            Confirmar traslado
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <FormError error={mutation.error} />
        {localError && (
          <p className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
            {localError}
          </p>
        )}

        <Select
          label="Tipo de traslado"
          options={[
            { value: 'interno', label: 'Interno — cambio de aula en el colegio' },
            { value: 'externo', label: 'Externo — sale a otro establecimiento' },
          ]}
          value={tipo}
          onChange={(event) => {
            setTipo(event.target.value as 'interno' | 'externo')
            setLocalError('')
          }}
        />

        {tipo === 'interno' && (
          <Select
            label="Aula de destino"
            options={[{ value: '', label: 'Selecciona…' }, ...aulaOpciones]}
            value={aulaDestino}
            disabled={aulasQuery.isLoading}
            onChange={(event) => setAulaDestino(event.target.value)}
            required
          />
        )}

        <Input
          label={tipo === 'externo' ? 'Colegio de destino / motivo' : 'Motivo (opcional)'}
          value={motivo}
          onChange={(event) => setMotivo(event.target.value)}
          maxLength={200}
          placeholder={tipo === 'externo' ? 'ej. I.E. San Miguel' : 'ej. Cambio por traslado de domicilio'}
        />

        <Input
          label="Fecha del movimiento"
          type="date"
          value={fecha}
          onChange={(event) => setFecha(event.target.value)}
          required
        />

        <p className="text-xs text-zinc-500">
          {tipo === 'interno'
            ? 'Se actualiza el aula de la matrícula y se registra el movimiento en el historial.'
            : 'La matrícula queda inactiva y el movimiento queda en el historial; puede volver a matricularse cuando regrese.'}
        </p>
      </div>
    </Modal>
  )
}
