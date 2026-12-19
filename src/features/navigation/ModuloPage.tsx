import { PAGE_REGISTRY } from '@/app/pageRegistry'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { TesoreriaHome } from '@/features/tesoreria/TesoreriaHome'
import type { Menu } from '@/lib/types'
import { isTreasuryModule } from './modulos'
import { useModuleNavigation } from './useModuleNavigation'

export function ModuloPage({ root }: { root: Menu }) {
  const { tabs, active } = useModuleNavigation(root)

  if (tabs.length === 0) return <ForbiddenPage />

  if (isTreasuryModule(root)) {
    const destinations = tabs.flatMap((menu) =>
      menu.ruta && PAGE_REGISTRY[menu.ruta]
        ? [{ id: menu.id, nombre: menu.nombre, icono: menu.icono, ruta: menu.ruta }]
        : [],
    )

    return <TesoreriaHome items={destinations} />
  }

  const Page = active.ruta ? PAGE_REGISTRY[active.ruta] : undefined

  return <div>{Page ? <Page /> : <PlaceholderPage title={active.nombre} />}</div>
}
