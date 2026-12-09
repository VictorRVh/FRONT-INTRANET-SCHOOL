import { createElement, Fragment } from 'react'
import { CheckCircle, X } from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'
import { menuIcon } from '@/components/icons/menuIcon'
import { EmptyState } from '@/components/ui/EmptyState'
import { isHiddenMenu } from '@/features/navigation/hiddenRoutes'
import { hubRuta } from '@/features/navigation/modulos'
import { childMenus, findMenuByRuta, useAuthStore, visibleRoots } from '@/stores/auth'
import type { Menu } from '@/lib/types'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const INSTITUCION_MENU: Menu = {
  id: -1,
  menu_padre_id: null,
  nombre: 'Institución',
  icono: 'school',
  ruta: '/institucion',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const ANIO_LECTIVO_MENU: Menu = {
  id: -3,
  menu_padre_id: null,
  nombre: 'Años Lectivos',
  icono: 'calendar-event',
  ruta: '/anio-lectivo',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const AULAS_MENU: Menu = {
  id: -4,
  menu_padre_id: null,
  nombre: 'Aulas',
  icono: 'home',
  ruta: '/aula',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const PREINSCRIPCION_MENU: Menu = {
  id: -5,
  menu_padre_id: null,
  nombre: 'Preinscripciones',
  icono: 'clipboard',
  ruta: '/preinscripcion',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const MIS_PREINS_MENU: Menu = {
  id: -7,
  menu_padre_id: null,
  nombre: 'Mis Preinscripciones',
  icono: 'users',
  ruta: '/preinscripcion-mia',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const MATRICULAS_MENU: Menu = {
  id: -6,
  menu_padre_id: null,
  nombre: 'Matrículas',
  icono: 'school',
  ruta: '/matricula',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

function isAdminRoot(menu: Menu) {
  return menu.nombre.trim().toLowerCase() === 'administracion'
}

function tieneAccesoInstitucion(menus: Menu[]): boolean {
  return ['/nivel', '/grado-area', '/curso'].every(
    (ruta) => findMenuByRuta(menus, ruta)?.permisos.ver,
  )
}

function MenuGlyph({ icono }: { icono: string | null }) {
  return createElement(menuIcon(icono), { size: 18 })
}

function NavItem({
  menu,
  onClose,
  check,
}: {
  menu: Menu
  onClose: () => void
  check?: boolean
}) {
  return (
    <NavLink
      to={menu.ruta ?? '/'}
      onClick={onClose}
      className={({ isActive }) =>
        `flex min-h-9 items-center gap-2 rounded-none px-2 text-sm transition-colors ${
          isActive
            ? 'bg-zinc-100 font-medium text-zinc-900'
            : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
        }`
      }
    >
      <MenuGlyph icono={menu.icono} />
      <span className="truncate">{menu.nombre}</span>
      {check && <CheckCircle weight="fill" size={14} className="ml-auto text-emerald-600" />}
    </NavLink>
  )
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const allMenus = useAuthStore((state) => state.menus)
  const menus = allMenus.filter((menu) => !isHiddenMenu(menu))
  const roots = visibleRoots(menus)
  const puedeVerInstitucion = tieneAccesoInstitucion(allMenus)
  const puedeVerAnioLectivo = findMenuByRuta(allMenus, '/anio-lectivo')?.permisos.ver ?? false
  const puedeVerAulas = findMenuByRuta(allMenus, '/aula')?.permisos.ver ?? false
  const puedeVerSeccion = findMenuByRuta(allMenus, '/seccion')?.permisos.ver ?? false
  const puedeEntrarAulas = puedeVerAulas || puedeVerSeccion
  const puedeVerMatriculas = findMenuByRuta(allMenus, '/matricula')?.permisos.ver ?? false
  const puedeVerPreinscripcion =
    findMenuByRuta(allMenus, '/preinscripcion')?.permisos.ver ?? false
  const puedeVerMisPreinscripcion =
    findMenuByRuta(allMenus, '/preinscripcion-mia')?.permisos.ver ?? false

  const renderRoot = (root: Menu) => {
    const children = childMenus(menus, root.id).filter((menu) => menu.permisos.ver)

    if (isAdminRoot(root)) {
      if (children.length === 0) return null
      return (
        <NavItem
          menu={{
            ...root,
            nombre: 'Administración',
            ruta: '/administracion',
            icono: root.icono ?? 'cog',
          }}
          onClose={onClose}
          check
        />
      )
    }

    if (children.length > 0) {
      const esAcademico = root.nombre.trim().toLowerCase() === 'academico'
      return (
        <>
          <NavItem menu={{ ...root, ruta: hubRuta(root.nombre) }} onClose={onClose} />
          {esAcademico && puedeVerAnioLectivo && (
            <NavItem menu={ANIO_LECTIVO_MENU} onClose={onClose} check />
          )}
          {esAcademico && puedeEntrarAulas && (
            <NavItem menu={AULAS_MENU} onClose={onClose} check />
          )}
          {esAcademico && puedeVerMisPreinscripcion && (
            <NavItem menu={MIS_PREINS_MENU} onClose={onClose} />
          )}
          {esAcademico && puedeVerPreinscripcion && (
            <NavItem menu={PREINSCRIPCION_MENU} onClose={onClose} check />
          )}
          {esAcademico && puedeVerMatriculas && (
            <NavItem menu={MATRICULAS_MENU} onClose={onClose} check />
          )}
        </>
      )
    }

    return root.ruta ? <NavItem menu={root} onClose={onClose} /> : null
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-14 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-200 bg-white transition-transform duration-200 lg:z-20 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 pt-3 lg:hidden">
          <span className="text-[10px] font-semibold tracking-widest text-zinc-400 uppercase">
            Menú
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="flex size-9 items-center justify-center rounded-none text-zinc-600 transition-colors hover:bg-zinc-100"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
          {roots.length === 0 && !puedeVerInstitucion && (
            <EmptyState title="Sin secciones" description="No hay menús disponibles." />
          )}

          {roots.length === 0 && puedeVerInstitucion && (
            <NavItem menu={INSTITUCION_MENU} onClose={onClose} check />
          )}

          {roots.map((root, index) => (
            <Fragment key={root.id}>
              {renderRoot(root)}
              {index === 0 && puedeVerInstitucion && (
                <NavItem menu={INSTITUCION_MENU} onClose={onClose} check />
              )}
            </Fragment>
          ))}
        </nav>
      </aside>
    </>
  )
}
