import { createElement, Fragment, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CaretDown, CheckCircle, Sidebar as SidebarIcon, X } from '@phosphor-icons/react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { menuIcon } from '@/components/icons/menuIcon'
import { EmptyState } from '@/components/ui/EmptyState'
import { AULA_AREAS } from '@/features/aula-virtual/navigation'
import { docenteApi } from '@/features/shared/api'
import { isHiddenMenu } from '@/features/navigation/hiddenRoutes'
import { hubRuta } from '@/features/navigation/modulos'
import { childMenus, findMenuByRuta, useAuthStore, visibleRoots } from '@/stores/auth'
import {
  menusForWorkspace,
  pathInWorkspace,
} from '@/features/navigation/workspaces'
import type { WorkspaceId } from '@/features/navigation/workspaces'
import type { Menu } from '@/lib/types'

interface SidebarProps {
  open: boolean
  onClose: () => void
  /** Modo retráctil: en pantallas lg el sidebar queda en iconos (64px). */
  collapsed: boolean
  onToggle: () => void
  workspace: WorkspaceId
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

const DATOS_INSTITUCION_MENU: Menu = {
  id: -2,
  menu_padre_id: null,
  nombre: 'Datos de Institución',
  icono: 'building',
  ruta: '/datos-institucion',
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

const MATRICULAS_MENU: Menu = {
  id: -6,
  menu_padre_id: null,
  nombre: 'Matrículas',
  icono: 'school',
  ruta: '/matricula',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const INFORMES_DOCENTE_MENU: Menu = {
  id: -7,
  menu_padre_id: null,
  nombre: 'Informes académicos',
  icono: 'trending-up',
  ruta: '/docente/informes',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const PROGRAMACION_DOCENTE_MENU: Menu = {
  id: -8,
  menu_padre_id: null,
  nombre: 'Programación de sesiones',
  icono: 'calendar-event',
  ruta: '/docente/planificacion',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

const HORARIO_DOCENTE_MENU: Menu = {
  id: -9,
  menu_padre_id: null,
  nombre: 'Horario',
  icono: 'clock',
  ruta: '/docente/horario',
  orden: 0,
  permisos: { ver: true, crear: false, editar: false, eliminar: false },
}

/** Orden de los apartados de Intranet del docente. */
const ORDEN_DOCENTE_INTRANET: Record<string, number> = {
  '/docente/hoy': 0,
  '/docente/grupos': 1,
  '/docente/planificacion': 2,
  '/docente/asistencia': 3,
  '/docente/horario': 4,
  '/docente/evaluacion': 5,
}

function isAdminRoot(menu: Menu) {
  return menu.nombre.trim().toLowerCase() === 'administracion'
}

function tieneAccesoInstitucion(menus: Menu[]): boolean {
  return ['/nivel', '/grado', '/curso'].every(
    (ruta) => findMenuByRuta(menus, ruta)?.permisos.ver,
  )
}

function MenuGlyph({ icono }: { icono: string | null }) {
  return createElement(menuIcon(icono), { size: 16 })
}

function navItemClassName(isActive: boolean, collapsed: boolean) {
  return `flex min-h-10 items-center gap-2 px-4 text-sm transition-[background-color,color,box-shadow] duration-200 ease-out ${
    collapsed ? 'lg:justify-center lg:px-0' : ''
  } ${
    isActive
      ? 'bg-gray-100 font-semibold text-gray-900 shadow-[inset_2px_0_0_0_#131313]'
      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
  }`
}

function NavItem({
  menu,
  onClose,
  check,
  collapsed,
  workspace,
}: {
  menu: Menu
  onClose: () => void
  check?: boolean
  collapsed?: boolean
  workspace: WorkspaceId
}) {
  if (menu.ruta === '/docente/aula-virtual' || menu.ruta === '/estudiante/aula-virtual') {
    return (
      <AulaVirtualNavItem
        menu={menu}
        onClose={onClose}
        collapsed={collapsed}
        workspace={workspace}
      />
    )
  }

  return (
    <NavLink
      to={pathInWorkspace(workspace, menu.ruta ?? '/')}
      onClick={onClose}
      title={collapsed ? menu.nombre : undefined}
      className={({ isActive }) => navItemClassName(isActive, Boolean(collapsed))}
    >
      <MenuGlyph icono={menu.icono} />
      <span className={`truncate${collapsed ? ' lg:hidden' : ''}`}>{menu.nombre}</span>
      {check && (
        <CheckCircle
          weight="fill"
          size={16}
          className={`ml-auto text-emerald-600${collapsed ? ' lg:hidden' : ''}`}
        />
      )}
    </NavLink>
  )
}

function AulaVirtualNavItem({
  menu,
  onClose,
  collapsed,
  workspace,
}: {
  menu: Menu
  onClose: () => void
  collapsed?: boolean
  workspace: WorkspaceId
}) {
  const [params, setParams] = useSearchParams()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const activeArea = AULA_AREAS.some((area) => area.id === params.get('docenteTab'))
    ? params.get('docenteTab')
    : AULA_AREAS[0].id

  function seleccionarArea(id: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      next.set('docenteTab', id)
      return next
    })
    onClose()
  }

  return (
    <div className="group relative">
      <div className="flex items-center">
        <NavLink
          to={pathInWorkspace(workspace, menu.ruta ?? '/')}
          onClick={onClose}
          title={collapsed ? menu.nombre : undefined}
          className={({ isActive }) => `${navItemClassName(isActive, Boolean(collapsed))} flex-1`}
        >
          <MenuGlyph icono={menu.icono} />
          <span className={`truncate${collapsed ? ' lg:hidden' : ''}`}>{menu.nombre}</span>
        </NavLink>
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Ocultar áreas de Aula Virtual' : 'Mostrar áreas de Aula Virtual'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="flex size-10 shrink-0 items-center justify-center text-gray-700 lg:hidden"
        >
          <CaretDown size={16} className={mobileMenuOpen ? 'rotate-180' : undefined} />
        </button>
      </div>
      {mobileMenuOpen && (
        <div className="space-y-2 pl-4 pt-2 lg:hidden">
          {AULA_AREAS.map((area) => (
            <AreaNavButton
              key={area.id}
              area={area}
              active={activeArea === area.id}
              onSelect={seleccionarArea}
            />
          ))}
        </div>
      )}
      <nav
        aria-label="Áreas de Aula Virtual"
        className="absolute left-full top-0 z-50 hidden w-56 rounded-lg bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,.08)] lg:group-hover:block lg:group-focus-within:block"
      >
        {AULA_AREAS.map((area) => (
          <AreaNavButton
            key={area.id}
            area={area}
            active={activeArea === area.id}
            onSelect={seleccionarArea}
          />
        ))}
      </nav>
    </div>
  )
}

function AreaNavButton({
  area,
  active,
  onSelect,
}: {
  area: (typeof AULA_AREAS)[number]
  active: boolean
  onSelect: (id: string) => void
}) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={() => onSelect(area.id)}
      className={`min-h-11 w-full border-l-2 px-4 py-2 text-left text-sm transition-colors ${
        active
          ? 'border-gray-900 bg-gray-50 font-medium text-gray-900'
          : 'border-transparent text-gray-700 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      {area.label}
    </button>
  )
}

export function Sidebar({ open, onClose, collapsed, onToggle, workspace }: SidebarProps) {
  const allMenus = useAuthStore((state) => state.menus)
  const superAdmin = useAuthStore((state) => state.usuario?.rol?.slug === 'super_admin')
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)
  const puedeVerConvivencia =
    workspace === 'intranet' &&
    (rolSlug === 'control-diario' || rolSlug === 'bienestar-estudiantil')
  const workspaceMenus = menusForWorkspace(allMenus, workspace, rolSlug)
  const menus = workspaceMenus.filter(
    (menu) => !isHiddenMenu(menu) && !(superAdmin && menu.ruta === '/estudiante/aula-virtual'),
  )
  const roots = visibleRoots(menus)
  const puedeVerInstitucion = workspace === 'intranet' && tieneAccesoInstitucion(allMenus)
  const puedeVerDatosInstitucion =
    workspace === 'intranet' && (findMenuByRuta(allMenus, '/datos-institucion')?.permisos.ver ?? false)
  const puedeVerAnioLectivo =
    workspace === 'intranet' && (findMenuByRuta(allMenus, '/anio-lectivo')?.permisos.ver ?? false)
  const puedeVerAulas =
    workspace === 'intranet' && (findMenuByRuta(allMenus, '/aula')?.permisos.ver ?? false)
  const puedeVerSeccion =
    workspace === 'intranet' && (findMenuByRuta(allMenus, '/seccion')?.permisos.ver ?? false)
  const puedeEntrarAulas = puedeVerAulas || puedeVerSeccion
  const puedeVerMatriculas =
    workspace === 'intranet' && (findMenuByRuta(allMenus, '/matricula')?.permisos.ver ?? false)
  const puedeVerPreinscripcion =
    workspace === 'intranet' && (findMenuByRuta(allMenus, '/preinscripcion')?.permisos.ver ?? false)

  // El apartado Tutoría aparece automáticamente si el docente tiene cargo Tutor en un aula.
  const esDocente = rolSlug === 'docente'
  const tutorAulasQuery = useQuery({
    queryKey: ['docente', 'tutor-aulas'],
    queryFn: docenteApi.tutorEnfoquesAulas,
    enabled: esDocente,
    staleTime: 60_000,
  })
  const mostrarTutor =
    esDocente && workspace === 'intranet' && (tutorAulasQuery.data?.length ?? 0) > 0
  const puedeVerAulaVirtual =
    esDocente &&
    workspace === 'aula-virtual' &&
    (findMenuByRuta(allMenus, '/docente/aula-virtual')?.permisos.ver ?? false)
  const rootsDocenteIntranet = [...roots].sort(
    (a, b) =>
      (ORDEN_DOCENTE_INTRANET[a.ruta ?? ''] ?? 99) - (ORDEN_DOCENTE_INTRANET[b.ruta ?? ''] ?? 99),
  )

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
          onClose={onClose} collapsed={collapsed}
          workspace={workspace}
          check
        />
      )
    }

    if (children.length > 0) {
      const esAcademico = root.nombre.trim().toLowerCase() === 'academico'
      return (
        <>
          <NavItem menu={{ ...root, ruta: hubRuta(root.nombre) }} onClose={onClose} collapsed={collapsed} workspace={workspace} />
          {esAcademico && puedeVerAnioLectivo && (
            <NavItem menu={ANIO_LECTIVO_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
          )}
          {esAcademico && puedeEntrarAulas && (
            <NavItem menu={AULAS_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
          )}
          {esAcademico && puedeVerPreinscripcion && (
            <NavItem menu={PREINSCRIPCION_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
          )}
          {esAcademico && puedeVerMatriculas && (
            <NavItem menu={MATRICULAS_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
          )}
        </>
      )
    }

    return root.ruta ? <NavItem menu={root} onClose={onClose} collapsed={collapsed} workspace={workspace} /> : null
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
        className={`fixed top-2 bottom-2 left-2 z-50 flex w-56 flex-col rounded-3xl bg-white shadow-[0_4px_16px_rgba(0,0,0,.06)] transition-[width,transform] duration-200 ease-out lg:z-20 lg:translate-x-0 ${
          collapsed ? 'lg:w-16' : ''
        } ${open ? 'translate-x-0' : 'translate-x-[calc(-100%_-_8px)]'}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="absolute top-4 right-4 flex size-10 items-center justify-center text-gray-700 transition-colors hover:bg-gray-100 lg:hidden"
        >
          <X size={20} />
        </button>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-4 lg:overflow-visible">
          {puedeVerConvivencia ? (
            <NavLink
              to={pathInWorkspace(workspace, '/docente/convivencia')}
              onClick={onClose}
              title={collapsed ? 'Convivencia escolar' : undefined}
              className={({ isActive }) => navItemClassName(isActive, collapsed)}
            >
              <MenuGlyph icono="shield-check" />
              <span className={`truncate${collapsed ? ' lg:hidden' : ''}`}>
                Convivencia escolar
              </span>
            </NavLink>
          ) : esDocente && workspace === 'aula-virtual' ? (
            puedeVerAulaVirtual ? (
              <NavLink
                to={pathInWorkspace(workspace, '/docente/aula-virtual')}
                onClick={onClose}
                title={collapsed ? 'Mis cursos' : undefined}
                className={({ isActive }) => navItemClassName(isActive, collapsed)}
              >
                <MenuGlyph icono="device-laptop" />
                <span className={`truncate${collapsed ? ' lg:hidden' : ''}`}>Mis cursos</span>
                {collapsed && (
                  <span className="hidden text-[10px] font-semibold lg:inline">MC</span>
                )}
              </NavLink>
            ) : (
              <EmptyState title="Sin secciones" description="No hay menús disponibles." />
            )
          ) : esDocente && workspace === 'intranet' ? (
            <>
              {roots.length === 0 && !mostrarTutor && (
                <EmptyState title="Sin secciones" description="No hay menús disponibles." />
              )}

              {['/docente/hoy', '/docente/grupos'].map((ruta) => {
                const root = rootsDocenteIntranet.find((item) => item.ruta === ruta)
                return root ? (
                  <Fragment key={root.id}>{renderRoot(root)}</Fragment>
                ) : null
              })}

              <NavItem
                menu={PROGRAMACION_DOCENTE_MENU}
                onClose={onClose}
                collapsed={collapsed}
                workspace={workspace}
              />

              {rootsDocenteIntranet
                .filter((root) => root.ruta === '/docente/asistencia')
                .map((root) => (
                  <Fragment key={root.id}>{renderRoot(root)}</Fragment>
                ))}

              <NavItem
                menu={HORARIO_DOCENTE_MENU}
                onClose={onClose}
                collapsed={collapsed}
                workspace={workspace}
              />

              {rootsDocenteIntranet
                .filter((root) => root.ruta === '/docente/evaluacion')
                .map((root) => (
                  <Fragment key={root.id}>
                    {renderRoot({ ...root, nombre: 'Notas' })}
                  </Fragment>
                ))}

              {mostrarTutor && (
                <div className="space-y-1">
                  <div
                    className={`flex min-h-10 items-center gap-2 px-4 text-sm font-semibold text-gray-900 ${
                      collapsed ? 'lg:justify-center lg:px-0' : ''
                    }`}
                  >
                    <MenuGlyph icono="user" />
                    <span className={collapsed ? 'lg:hidden' : ''}>Tutoría</span>
                  </div>
                  <NavLink
                    to={pathInWorkspace(workspace, '/docente/tutor/enfoques-transversales')}
                    onClick={onClose}
                    title={collapsed ? 'Evaluación de Enfoques Transversales' : undefined}
                    className={({ isActive }) =>
                      `flex min-h-9 items-center gap-2 rounded-md pr-4 text-xs leading-tight transition-colors ${
                        collapsed ? 'lg:justify-center lg:px-2' : 'pl-9'
                      } ${
                        isActive
                          ? 'bg-gray-100 font-semibold text-gray-900 shadow-[inset_2px_0_0_0_#131313]'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`
                    }
                  >
                    <span className={collapsed ? 'lg:hidden' : ''}>
                      Evaluación de Enfoques Transversales
                    </span>
                    {collapsed && (
                      <span className="hidden text-[10px] font-semibold lg:inline">ET</span>
                    )}
                  </NavLink>
                </div>
              )}

              <NavItem
                menu={INFORMES_DOCENTE_MENU}
                onClose={onClose}
                collapsed={collapsed}
                workspace={workspace}
              />

            </>
          ) : (
            <>
              {roots.length === 0 && !puedeVerInstitucion && (
                <EmptyState title="Sin secciones" description="No hay menús disponibles." />
              )}

              {roots.length === 0 && puedeVerInstitucion && (
                <NavItem menu={INSTITUCION_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
              )}

              {roots.length === 0 && puedeVerDatosInstitucion && (
                <NavItem menu={DATOS_INSTITUCION_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
              )}

              {roots.map((root, index) => (
                <Fragment key={root.id}>
                  {renderRoot(root)}
                  {index === 0 && puedeVerInstitucion && (
                    <NavItem menu={INSTITUCION_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
                  )}
                  {index === 0 && puedeVerDatosInstitucion && (
                    <NavItem menu={DATOS_INSTITUCION_MENU} onClose={onClose} collapsed={collapsed} workspace={workspace} check />
                  )}
                </Fragment>
              ))}
            </>
          )}
        </nav>

        <div
          className={`flex items-center justify-between gap-2 px-4 py-4${collapsed ? ' lg:flex-col lg:px-2' : ''}`}
        >
          <span
            className={`text-sm font-bold tracking-[0.18em] text-gray-900${collapsed ? ' lg:hidden' : ''}`}
          >
            CRAMER
          </span>
          {collapsed && (
            <span className="hidden text-sm font-bold text-gray-900 lg:inline">C</span>
          )}
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expandir menú' : 'Contraer menú'}
            className="hidden size-10 shrink-0 items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 lg:flex"
          >
            <SidebarIcon size={20} />
          </button>
        </div>
      </aside>
    </>
  )
}
