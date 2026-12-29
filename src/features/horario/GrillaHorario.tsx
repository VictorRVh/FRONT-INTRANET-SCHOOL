import type { ReactNode } from 'react'
import type { BloqueHorario, DiaSemana } from '@/features/shared/api'

interface GrillaHorarioProps {
  dias: DiaSemana[]
  bloques: BloqueHorario[]
  renderCelda: (dia: DiaSemana, bloque: BloqueHorario) => ReactNode
  /** Horas del bloque junto al nombre (inline) o debajo de él (block). */
  horas?: 'inline' | 'block'
  minWidthClassName?: string
  cellClassName?: (dia: DiaSemana) => string
}

/** Tabla días × bloques compartida por disponibilidad y vista de horario. */
export function GrillaHorario({
  dias,
  bloques,
  renderCelda,
  horas = 'inline',
  minWidthClassName = 'min-w-[560px]',
  cellClassName,
}: GrillaHorarioProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-100">
      <table
        className={`w-full border-separate border-spacing-0 text-left text-[12px] ${minWidthClassName}`}
      >
        <thead>
          <tr className="bg-gray-50">
            <th className="whitespace-nowrap px-4 py-2 font-semibold text-gray-600">Bloque</th>
            {dias.map((dia) => (
              <th
                key={dia.id}
                className={`whitespace-nowrap px-4 py-2 text-center font-semibold ${
                  dia.laborable ? 'text-gray-600' : 'text-gray-400'
                }`}
              >
                {dia.nombre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bloques.map((bloque) => {
            const receso = (bloque.tipo ?? '').trim().toLowerCase() === 'receso'
            return (
            <tr key={bloque.id} className={`border-t border-gray-100 ${receso ? 'bg-gray-50' : ''}`}>
              <th className="whitespace-nowrap px-4 py-2 text-left align-top font-medium text-gray-900">
                {bloque.nombre}
                {receso ? (
                  <span className="ml-2 rounded-full border border-gray-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-600">
                    Receso
                  </span>
                ) : null}
                <span
                  className={
                    horas === 'inline' ? 'ml-2 font-normal text-gray-600' : 'block font-normal text-gray-600'
                  }
                >
                  {bloque.hora_inicio.slice(0, 5)}-{bloque.hora_fin.slice(0, 5)}
                </span>
              </th>
              {dias.map((dia) => (
                <td key={dia.id} className={cellClassName?.(dia)}>
                  {renderCelda(dia, bloque)}
                </td>
              ))}
            </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

