import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { FormError } from '@/features/shared/FormError'
import type { BloqueHorario, DiaSemana, Disponibilidad, SlotDisponibilidad } from './api'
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
          disponible: !noDisponibles.has(claveSlot(dia.id, bloque.id)),
        })),
      )
      return onSave(slots)
    },
    onSuccess: () => onSaved(),
  })

  function alternar(dia: DiaSemana, bloque: BloqueHorario) {
    if (!canEdit || !dia.laborable) return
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
      <div className="overflow-x-auto rounded-lg border border-gray-100">
        <table className="w-full min-w-[560px] border-separate border-spacing-0 text-left text-[12px]">
          <thead>
            <tr className="bg-gray-50">
              <th className="whitespace-nowrap px-3 py-2 font-semibold text-gray-600">Bloque</th>
              {dias.map((dia) => (
                <th
                  key={dia.id}
                  className={`whitespace-nowrap px-3 py-2 text-center font-semibold ${
                    dia.laborable ? 'text-gray-600' : 'text-gray-400'
                  }`}
                >
                  {dia.nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bloques.map((bloque) => (
              <tr key={bloque.id} className="border-t border-gray-100">
                <th className="whitespace-nowrap px-3 py-2 text-left font-medium text-gray-900">
                  {bloque.nombre}
                  <span className="ml-2 font-normal text-gray-500">
                    {bloque.hora_inicio.slice(0, 5)}–{bloque.hora_fin.slice(0, 5)}
                  </span>
                </th>
                {dias.map((dia) => {
                  const habilitado = dia.laborable
                  const disponible = !noDisponibles.has(claveSlot(dia.id, bloque.id))
                  return (
                    <td key={dia.id} className="px-1 py-1 text-center">
                      <button
                        type="button"
                        aria-pressed={disponible}
                        aria-label={`${dia.nombre} ${bloque.nombre}`}
                        disabled={!canEdit || !habilitado}
                        onClick={() => alternar(dia, bloque)}
                        className={`h-7 w-full min-w-12 rounded border text-[12px] font-medium transition-colors ${
                          !habilitado
                            ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300'
                            : disponible
                              ? 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                              : 'border-gray-900 bg-gray-900 text-white'
                        }`}
                      >
                        {!habilitado ? '—' : disponible ? 'Sí' : 'No'}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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
