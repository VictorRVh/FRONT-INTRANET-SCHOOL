import { useSearchParams } from 'react-router-dom'
import { PAGE_REGISTRY } from '@/app/pageRegistry'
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
      <div className="mb-4 flex flex-wrap gap-1 border-b border-zinc-200 pb-2">
        {children.map((menu) => {
          const selected = menu.id === active.id
          return (
            <button
              key={menu.id}
              type="button"
              onClick={() => setParams({ moduloTab: tabId(menu) })}
              className={`rounded-none px-3 py-1.5 text-sm font-medium transition-colors ${
                selected
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {menu.nombre}
            </button>
          )
        })}
      </div>

      {Page ? <Page /> : <PlaceholderPage title={active.nombre} />}
    </div>
  )
}
