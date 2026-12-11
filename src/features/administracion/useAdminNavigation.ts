import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PAGE_REGISTRY } from '@/app/pageRegistry'
import { isHiddenMenu } from '@/features/navigation/hiddenRoutes'
import { childMenus, rootMenus, useAuthStore } from '@/stores/auth'
import type { Menu } from '@/lib/types'

function isAdminRoot(menu: Menu) {
  return menu.nombre.trim().toLowerCase() === 'administracion'
}

export function useAdminNavigation() {
  const menus = useAuthStore((state) => state.menus)
  const [params, setParams] = useSearchParams()

  const root = useMemo(() => rootMenus(menus).find(isAdminRoot), [menus])

  const tabs = useMemo(() => {
    if (!root) return []
    return childMenus(menus, root.id).filter((menu) => {
      if (!menu.permisos.ver || isHiddenMenu(menu)) return false
      if (!menu.ruta) return false
      return Boolean(PAGE_REGISTRY[menu.ruta])
    })
  }, [menus, root])

  const requested = params.get('adminTab')
  const active = tabs.find((tab) => tab.ruta === `/${requested}`) ?? tabs[0]

  return {
    tabs,
    active,
    selectTab: (id: string) => setParams({ adminTab: id }),
  }
}
