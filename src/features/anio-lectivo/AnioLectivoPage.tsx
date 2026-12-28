import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CalendarDots } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { usePageBack } from '@/components/ui/PageBackContext'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { periodoConfig } from '@/features/periodo/config'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { HorarioPage } from '@/features/horario/HorarioPage'
import { CalendarioAnual } from './CalendarioPage'
import { anioLectivoConfig } from './config'

export function AnioLectivoPage() {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const [periodosDe, setPeriodosDe] = useState<{ id: number; nombre: string } | null>(null)
  usePageBack(periodosDe ? { label: 'Volver', onClick: () => setPeriodosDe(null) } : null)

  const puedeVerAnios = useMenuPermissions('/anio-lectivo')?.ver ?? false
  const puedeVerPeriodos = useMenuPermissions('/periodo')?.ver ?? false

  if (!puedeVerAnios) return <ForbiddenPage />

  const tabs = [
    { id: 'anios', label: 'Años' },
    { id: 'calendarizacion', label: 'Calendarización' },
    { id: 'horario', label: 'Horario' },
  ]
  const requested = params.get('anioTab')
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0]

  if (periodosDe) {
    const configPeriodos: CrudConfig = {
      ...periodoConfig,
      title: `Periodos de ${periodosDe.nombre}`,
      fixedFields: { anio_lectivo_id: periodosDe.id },
    }
    return <CrudPage config={configPeriodos} />
  }

  return (
    <div>
      {active.id === 'calendarizacion' ? (
        <CalendarioAnual />
      ) : active.id === 'horario' ? (
        <HorarioPage />
      ) : (
        <CrudPage
          config={anioLectivoConfig}
          rowAction={(row) =>
            puedeVerPeriodos ? (
              <ActionButton
                label="Periodos"
                onClick={() =>
                  setPeriodosDe({ id: Number(row.id), nombre: String(row.nombre) })
                }
              >
                <CalendarDots size={16} />
              </ActionButton>
            ) : null
          }
        />
      )}
    </div>
  )
}
