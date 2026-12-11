import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, CalendarDots } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { periodoConfig } from '@/features/periodo/config'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { CalendarioAnual } from './CalendarioPage'
import { anioLectivoConfig } from './config'

export function AnioLectivoPage() {
  const [params, setParams] = useSearchParams()
  const [periodosDe, setPeriodosDe] = useState<{ id: number; nombre: string } | null>(null)

  const puedeVerAnios = useMenuPermissions('/anio-lectivo')?.ver ?? false
  const puedeVerPeriodos = useMenuPermissions('/periodo')?.ver ?? false

  if (!puedeVerAnios) return <ForbiddenPage />

  const tabs = [
    { id: 'anios', label: 'Años' },
    { id: 'calendarizacion', label: 'Calendarización' },
  ]
  const requested = params.get('anioTab')
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0]

  if (periodosDe) {
    const configPeriodos: CrudConfig = {
      ...periodoConfig,
      title: `Periodos de ${periodosDe.nombre}`,
      fixedFields: { anio_lectivo_id: periodosDe.id },
    }
    return (
      <div>
        <div className="mb-3">
          <Button variant="secondary" onClick={() => setPeriodosDe(null)}>
            <ArrowLeft size={16} weight="bold" />
            Volver
          </Button>
        </div>
        <CrudPage config={configPeriodos} />
      </div>
    )
  }

  return (
    <div>
      <TabNavigation
        label="Secciones de Años Lectivos"
        items={tabs.map((tab) => ({ id: tab.id, label: tab.label }))}
        activeId={active.id}
        onSelect={(id) => setParams({ anioTab: id })}
      />

      {active.id === 'calendarizacion' ? (
        <CalendarioAnual />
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
                <CalendarDots size={17} />
              </ActionButton>
            ) : null
          }
        />
      )}
    </div>
  )
}
