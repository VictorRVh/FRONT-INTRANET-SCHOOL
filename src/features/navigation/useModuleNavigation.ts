import { useSearchParams } from 'react-router-dom'
import { childMenus, useAuthStore } from '@/stores/auth'
import type { Menu } from '@/lib/types'
import { isHiddenMenu } from './hiddenRoutes'
import { tabId } from './modulos'

export function useModuleNavigation(root?: Menu) {
  const menus = useAuthStore((state) => state.menus)
  const [params, setParams] = useSearchParams()

  const tabs = root ? childMenus(menus, root.id).filter(
    (menu) => menu.permisos.ver && !isHiddenMenu(menu),
  ) : []
  const requested = params.get('moduloTab')
  const active = tabs.find((menu) => tabId(menu) === requested) ?? tabs[0]

  return {
    tabs,
    active,
    selectTab: (id: string) => setParams({ moduloTab: id }),
  }
}
