import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { FormError } from '@/features/shared/FormError'
import type { BloqueHorario, DiaSemana, Disponibilidad, SlotDisponibilidad } from '@/features/shared/api'
import { GrillaHorario } from './GrillaHorario'
import { claveSlot } from './utils'

interface DisponibilidadGridProps {
  initial: Disponibilidad[]
  dias: DiaSemana[]
  bloques: BloqueHorario[]
  canEdit: boolean
  onSave: (slots: SlotDisponibilidad[]) => Promise<unknown>
  onSaved: () => void
}

export function DisponibilidadGrid({
  initial,
  dias,
  bloques,
  canEdit,
  onSave,
  onSaved,
}: DisponibilidadGridProps) {
  const [noDisponibles, setNoDisponibles] = useState<Set<string>>(
    () =>
      new Set(
        initial
          .filter((item) => !item.disponible)
          .map((item) => claveSlot(item.dia_semana_id, item.bloque_horario_id)),
      ),
  )

  const guardar = useMutation({
    mutationFn: () => {
      const slots = dias.flatMap((dia) =>
        bloques.map((bloque) => ({
          dia_semana_id: dia.id,
          bloque_horario_id: bloque.id,
          disponible:
            (bloque.tipo ?? '').trim().toLowerCase() === 'receso'
              ? false
              : !noDisponibles.has(claveSlot(dia.id, bloque.id)),
        })),
      )
      return onSave(slots)
    },
    onSuccess: () => onSaved(),
  })

  function alternar(dia: DiaSemana, bloque: BloqueHorario) {
    if (!canEdit || !dia.laborable) return
    if ((bloque.tipo ?? '').trim().toLowerCase() === 'receso') return
    const clave = claveSlot(dia.id, bloque.id)
    setNoDisponibles((prev) => {
      const next = new Set(prev)
      if (next.has(clave)) next.delete(clave)
      else next.add(clave)
      return next
    })
  }

  if (bloques.length === 0) {
    return <p className="py-8 text-center text-sm text-gray-600">No hay bloques de horario activos.</p>
  }

  return (
    <div>
      <GrillaHorario
        dias={dias}
        bloques={bloques}
        cellClassName={() => 'px-2 py-2 text-center'}
        renderCelda={(dia, bloque) => {
          if ((bloque.tipo ?? '').trim().toLowerCase() === 'receso') {
            return <span className="text-[12px] text-gray-500">Receso</span>
          }
          const habilitado = dia.laborable
          const disponible = !noDisponibles.has(claveSlot(dia.id, bloque.id))
          return (
            <button
              type="button"
              aria-pressed={disponible}
              aria-label={`${dia.nombre} ${bloque.nombre}`}
              disabled={!canEdit || !habilitado}
              onClick={() => alternar(dia, bloque)}
              className={`h-8 w-full min-w-12 rounded border text-[12px] font-medium transition-colors ${
                !habilitado
                  ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300'
                  : disponible
                    ? 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                    : 'border-gray-900 bg-gray-900 text-white'
              }`}
            >
              {!habilitado ? '—' : disponible ? 'Sí' : 'No'}
            </button>
          )
        }}
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-600">
          {noDisponibles.size} bloques marcados como no disponibles.
        </p>
        <Button
          onClick={() => guardar.mutate()}
          disabled={!canEdit || guardar.isPending}
          loading={guardar.isPending}
        >
          Guardar disponibilidad
        </Button>
      </div>

      {guardar.isPending ? (
        <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
          <Spinner /> Guardando…
        </div>
      ) : null}
      {guardar.error ? <div className="mt-2"><FormError error={guardar.error} /></div> : null}
    </div>
  )
}

