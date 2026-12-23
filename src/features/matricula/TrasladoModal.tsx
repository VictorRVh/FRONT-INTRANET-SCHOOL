import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import type { SelectOption } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { fetchAll } from '@/features/shared/api'
import { trasladarMatricula } from './api'

interface TrasladoModalProps {
  matricula: Record<string, unknown>
  onClose: () => void
}

interface AulaDestinoTraslado {
  id: number
  nombre: string
  grado_id?: number | null
  seccion_id?: number | null
  anio_lectivo_id?: number | null
  activo?: boolean
  grado?: { id?: number; nombre?: string } | null
}

function hoy(): string {
  return new Date().toISOString().slice(0, 10)
}

export function TrasladoModal({ matricula, onClose }: TrasladoModalProps) {
  const queryClient = useQueryClient()
  const matriculaId = Number(matricula.id)
  const aulaActualId = Number(matricula.aula_id)
  const aulaActual = matricula.aula as
    | {
        grado_id?: number | null
        anio_lectivo_id?: number | null
        grado?: { id?: number; nombre?: string } | null
      }
    | undefined
  const periodo = matricula.periodo as { anio_lectivo_id?: number | null } | undefined
  const gradoActualId =
    Number(aulaActual?.grado_id ?? aulaActual?.grado?.id ?? matricula.grado_id ?? 0) || null
  const anioLectivoId =
    Number(aulaActual?.anio_lectivo_id ?? periodo?.anio_lectivo_id ?? 0) || null

  const [tipo, setTipo] = useState<'interno' | 'externo'>('interno')
  const [aulaDestino, setAulaDestino] = useState('')
  const [motivo, setMotivo] = useState('')
  const [fecha, setFecha] = useState(hoy())
  const [localError, setLocalError] = useState('')

  const filtrosAula: Array<{ field: string; value: string | number | boolean }> = []
  if (gradoActualId !== null) {
    filtrosAula.push({ field: 'grado_id', value: gradoActualId })
  }
  if (anioLectivoId !== null) {
    filtrosAula.push({ field: 'anio_lectivo_id', value: anioLectivoId })
  }

  const aulasQuery = useQuery({
    queryKey: ['aula', 'traslado', gradoActualId ?? 'all', anioLectivoId ?? 'all'],
    queryFn: () =>
      fetchAll<AulaDestinoTraslado>('aula', {
        sort: 'nombre',
        fields: filtrosAula,
      }),
    enabled: tipo === 'interno',
    staleTime: 60_000,
  })

  const aulaOpciones: SelectOption[] = (aulasQuery.data?.data ?? [])
    .filter((aula) => aula.id !== aulaActualId)
    .filter((aula) => aula.activo !== false)
    .filter(
      (aula) =>
        gradoActualId === null ||
        (aula.grado_id ?? aula.grado?.id ?? null) === gradoActualId,
    )
    .filter(
      (aula) =>
        anioLectivoId === null ||
        aula.anio_lectivo_id == null ||
        aula.anio_lectivo_id === anioLectivoId,
    )
    .map((aula) => ({
      value: String(aula.id),
      label: aula.grado?.nombre ? `${aula.nombre} - ${aula.grado.nombre}` : aula.nombre,
    }))

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        id: matriculaId,
        tipo,
        fecha,
        ...(tipo === 'interno'
          ? {
              aula_destino_id: Number(aulaDestino),
              ...(motivo.trim() ? { motivo: motivo.trim() } : {}),
            }
          : { motivo: motivo.trim() }),
      }

      await trasladarMatricula(payload)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matricula'] })
      void queryClient.invalidateQueries({ queryKey: ['historial-matricula'] })
      void queryClient.invalidateQueries({ queryKey: ['aula'] })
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
          <p className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700">
            {localError}
          </p>
        )}

        <Select
          label="Tipo de traslado"
          options={[
            { value: 'interno', label: 'Interno - cambio de aula en el colegio' },
            { value: 'externo', label: 'Externo - sale a otro establecimiento' },
          ]}
          value={tipo}
          onChange={(event) => {
            setTipo(event.target.value as 'interno' | 'externo')
            setLocalError('')
          }}
        />

        {tipo === 'interno' && (
          <>
            <Select
              label="Aula de destino"
              options={[
                {
                  value: '',
                  label: aulasQuery.isLoading
                    ? 'Cargando aulas...'
                    : aulaOpciones.length > 0
                      ? 'Selecciona.'
                      : 'Sin aulas disponibles en su grado',
                },
                ...aulaOpciones,
              ]}
              value={aulaDestino}
              disabled={aulasQuery.isLoading || aulaOpciones.length === 0}
              onChange={(event) => setAulaDestino(event.target.value)}
              required
            />
            <p className="text-xs text-gray-600">
              Solo se muestran las aulas del mismo grado
              {aulaActual?.grado?.nombre ? ` (${aulaActual.grado.nombre})` : ''}.
            </p>
          </>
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

        <p className="text-xs text-gray-600">
          {tipo === 'interno'
            ? 'Se actualiza el aula de la matrícula y se registra el movimiento en el historial.'
            : 'La matrícula queda con estado trasladada y el movimiento queda en el historial; puede volver a matricularse cuando regrese.'}
        </p>
      </div>
    </Modal>
  )
}
