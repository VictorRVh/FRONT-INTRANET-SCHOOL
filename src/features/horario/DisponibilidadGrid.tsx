import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { FormError } from '@/features/shared/FormError'
import type { BloqueHorario, DiaSemana, Disponibilidad, SlotDisponibilidad } from '@/features/shared/api'
import { GrillaHorario } from './GrillaHorario'
import { claveSlot, esBloqueRecreo } from './utils'

interface DisponibilidadGridProps {
  initial: Disponibilidad[]
  ocupados?: Map<string, string>
  dias: DiaSemana[]
  bloques: BloqueHorario[]
  canEdit: boolean
  onSave: (slots: SlotDisponibilidad[]) => Promise<unknown>
  onSaved: () => void
}

export function DisponibilidadGrid({
  initial,
  ocupados = new Map<string, string>(),
  dias,
  bloques,
  canEdit,
  onSave,
  onSaved,
}: DisponibilidadGridProps) {
  const [noDisponibles, setNoDisponibles] = useState<Set<string>>(() => {
    const bloquesRecreo = new Set(bloques.filter((bloque) => esBloqueRecreo(bloque)).map((bloque) => bloque.id))
    return new Set(
      initial
        .filter((item) => !item.disponible && !bloquesRecreo.has(item.bloque_horario_id))
        .map((item) => claveSlot(item.dia_semana_id, item.bloque_horario_id)),
    )
  })

  const bloquesDisponibles = bloques.filter((bloque) => !esBloqueRecreo(bloque))
  const noDisponiblesEfectivos = new Set(
    [...noDisponibles].filter((clave) => !ocupados.has(clave)),
  )

  const guardar = useMutation({
    mutationFn: () => {
      const slots = dias.flatMap((dia) =>
        bloquesDisponibles.map((bloque) => ({
          dia_semana_id: dia.id,
          bloque_horario_id: bloque.id,
          disponible: !noDisponiblesEfectivos.has(claveSlot(dia.id, bloque.id)),
        })),
      )
      return onSave(slots)
    },
    onSuccess: () => onSaved(),
  })

  function alternar(dia: DiaSemana, bloque: BloqueHorario) {
    if (!canEdit || !dia.laborable || esBloqueRecreo(bloque)) return
    const clave = claveSlot(dia.id, bloque.id)
    if (ocupados.has(clave)) return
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
          if (esBloqueRecreo(bloque)) {
            return (
              <span className="inline-flex h-8 items-center text-[12px] font-medium text-gray-400">
                Recreo
              </span>
            )
          }
          const habilitado = dia.laborable
          const clave = claveSlot(dia.id, bloque.id)
          const ocupado = ocupados.get(clave)
          const disponible = !noDisponiblesEfectivos.has(clave)
          return (
            <button
              type="button"
              aria-pressed={!ocupado && disponible}
              aria-label={
                ocupado
                  ? `${dia.nombre} ${bloque.nombre}: ocupado por ${ocupado}`
                  : `${dia.nombre} ${bloque.nombre}`
              }
              title={ocupado ? `Ocupado por ${ocupado}` : undefined}
              disabled={!canEdit || !habilitado || Boolean(ocupado)}
              onClick={() => alternar(dia, bloque)}
              className={`min-h-8 w-full min-w-20 rounded border px-1 py-1 text-[12px] font-medium transition-colors ${
                !habilitado
                  ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300'
                  : ocupado
                    ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-600'
                    : disponible
                      ? 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                      : 'border-gray-900 bg-gray-900 text-white'
              }`}
            >
              {!habilitado ? (
                '—'
              ) : ocupado ? (
                <span className="block max-w-32 truncate text-[10px] font-semibold leading-tight">
                  {ocupado}
                </span>
              ) : disponible ? (
                'Sí'
              ) : (
                'No'
              )}
            </button>
          )
        }}
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-600">
          {noDisponiblesEfectivos.size} bloques marcados como no disponibles
          {ocupados.size > 0 ? ` · ${ocupados.size} bloques ocupados` : ''}.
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

