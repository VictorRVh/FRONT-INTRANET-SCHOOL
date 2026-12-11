import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PAGE_REGISTRY } from '@/app/pageRegistry'
import { isHiddenMenu } from '@/features/navigation/hiddenRoutes'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { childMenus, rootMenus, useAuthStore } from '@/stores/auth'
import type { Menu } from '@/lib/types'

function isAdminRoot(menu: Menu) {
  return menu.nombre.trim().toLowerCase() === 'administracion'
}

export function AdministracionPage() {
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

  if (tabs.length === 0) return <ForbiddenPage />

  const requested = params.get('adminTab')
  const active = tabs.find((tab) => tab.ruta === `/${requested}`) ?? tabs[0]
  const Page = active.ruta ? PAGE_REGISTRY[active.ruta] : undefined

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-1 border-b border-black/10">
        {tabs.map((tab) => {
          const isActive = tab.id === active.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setParams({ adminTab: (tab.ruta ?? '').replace(/^\//, '') })}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'text-zinc-900 underline decoration-2 underline-offset-[7px]'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {tab.nombre}
            </button>
          )
        })}
      </div>
      {Page ? <Page /> : null}
    </div>
  )
}
