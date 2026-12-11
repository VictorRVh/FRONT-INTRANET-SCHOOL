import { useSearchParams } from 'react-router-dom'
import { PAGE_REGISTRY } from '@/app/pageRegistry'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { childMenus, useAuthStore } from '@/stores/auth'
import type { Menu } from '@/lib/types'
import { isHiddenMenu } from './hiddenRoutes'
import { tabId } from './modulos'

export function ModuloPage({ root }: { root: Menu }) {
  const menus = useAuthStore((state) => state.menus)
  const [params, setParams] = useSearchParams()

  const children = childMenus(menus, root.id).filter(
    (menu) => menu.permisos.ver && !isHiddenMenu(menu),
  )

  if (children.length === 0) return <ForbiddenPage />

  const requested = params.get('moduloTab')
  const active = children.find((menu) => tabId(menu) === requested) ?? children[0]
  const Page = active.ruta ? PAGE_REGISTRY[active.ruta] : undefined

  return (
    <div>
      <TabNavigation
        label={`Submenús de ${root.nombre}`}
        items={children.map((menu) => ({ id: tabId(menu), label: menu.nombre }))}
        activeId={tabId(active)}
        onSelect={(id) => setParams({ moduloTab: id })}
      />

      {Page ? <Page /> : <PlaceholderPage title={active.nombre} />}
    </div>
  )
}
