import { useQuery } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { docenteApi, institucionApi } from '@/features/shared/api'
import { findMenuByRuta, useAuthStore } from '@/stores/auth'
import type { Menu } from '@/lib/types'
import { canonicalPath } from './workspaces'
import { rootFromPath, tabId } from './modulos'

const ETIQUETAS_DOCENTE: Record<string, string> = {
  '/docente/hoy': 'Inicio',
  '/docente/grupos': 'Mis asignaciones',
  '/docente/planificacion': 'Programación de sesiones',
  '/docente/evaluacion': 'Notas',
  '/docente/asistencia': 'Asistencia',
  '/docente/horario': 'Horario',
  '/docente/informes': 'Informes académicos',
}

export function useBreadcrumbs(): BreadcrumbItem[] {
  const { pathname: currentPath, search } = useLocation()
  const pathname = canonicalPath(currentPath)
  const menus = useAuthStore((state) => state.menus)

  const params = new URLSearchParams(search)
  const nivelId = pathname === '/institucion' ? Number(params.get('nivel')) || null : null
  const gradoId = pathname === '/institucion' ? Number(params.get('grado')) || null : null

  const nivelesQuery = useQuery({
    queryKey: ['institucion', 'niveles'],
    queryFn: institucionApi.niveles,
    enabled: nivelId !== null,
  })

  const gradosQuery = useQuery({
    queryKey: ['institucion', 'grados'],
    queryFn: institucionApi.grados,
    enabled: gradoId !== null,
  })

  const grupoDocenteId = pathname.startsWith('/docente') ? Number(params.get('grupo')) || 0 : 0

  const gruposDocenteQuery = useQuery({
    queryKey: ['docente', 'grupos'],
    queryFn: docenteApi.grupos,
    enabled: grupoDocenteId > 0,
  })

  if (pathname.startsWith('/docente')) {
    const items: BreadcrumbItem[] = [{ label: 'Inicio', to: '/' }]
    const seccion = gruposDocenteQuery.data?.find((grupo) => grupo.grupo_id === grupoDocenteId)
    const nombreSeccion = seccion ? `${seccion.curso} · ${seccion.aula}` : ''

    if (pathname === '/docente/grupos' && seccion) {
      items.push({ label: 'Mis asignaciones', to: '/docente/grupos' })
      items.push({ label: nombreSeccion })
      return items
    }

    if (pathname === '/docente/tutor/enfoques-transversales') {
      items.push({ label: 'Tutoría' })
      items.push({ label: 'Evaluación de Enfoques Transversales' })
      return items
    }

    if (pathname === '/docente/informes') {
      items.push({ label: 'Informes académicos' })
      return items
    }

    if (pathname === '/docente/planificacion') {
      items.push({ label: 'Programación de sesiones' })
      return items
    }

    if (pathname === '/docente/horario') {
      items.push({ label: 'Horario' })
      return items
    }

    if (pathname === '/docente/aula-virtual') {
      items.push({
        label: 'Mis cursos',
        to: grupoDocenteId > 0 ? '/docente/aula-virtual' : undefined,
      })
      if (seccion) {
        items.push({
          label: `${seccion.curso} · ${seccion.aula}`,
          to: `/docente/aula-virtual?grupo=${grupoDocenteId}`,
        })
      }
      return items
    }

    if (pathname === '/docente/convivencia') {
      items.push({ label: 'Convivencia escolar' })
      return items
    }

    const current = findMenuByRuta(menus, pathname)

    // Los módulos del portal se abren desde una sección: conservan ese contexto.
    if (seccion) {
      items.push({ label: 'Mis asignaciones', to: '/docente/grupos' })
      items.push({ label: nombreSeccion, to: `/docente/grupos?grupo=${grupoDocenteId}` })
      if (current) items.push({ label: current.nombre })
      const pestañasPorRuta: Record<string, Record<string, string>> = {
        '/docente/asistencia': {},
      }
      const pestañaActiva = params.get('docenteTab')
      const etiquetaPestaña = pestañaActiva
        ? pestañasPorRuta[pathname]?.[pestañaActiva]
        : undefined
      if (etiquetaPestaña) items.push({ label: etiquetaPestaña })
      return items
    }

    if (current) items.push({ label: ETIQUETAS_DOCENTE[pathname] ?? current.nombre })
    return items
  }

  if (pathname === '/' || pathname === '/dashboard') return []

  if (pathname === '/perfil') {
    return [{ label: 'Inicio', to: '/' }, { label: 'Mi perfil' }]
  }

  if (pathname === '/administracion') {
    const items: BreadcrumbItem[] = [
      { label: 'Inicio', to: '/' },
      { label: 'Administración' },
    ]
    const tab = params.get('adminTab')
    const active = tab ? menus.find((menu) => menu.ruta === `/${tab}`) : undefined
    if (active) items.push({ label: active.nombre })
    return items
  }

  if (pathname === '/institucion') {
    const nivel = nivelesQuery.data?.data.find((item) => item.id === nivelId)
    const grado = gradosQuery.data?.data.find((item) => item.id === gradoId)

    const items: BreadcrumbItem[] = [
      { label: 'Inicio', to: '/' },
      { label: 'Institución', to: nivelId ? '/institucion' : undefined },
    ]

    if (nivel) {
      items.push({
        label: nivel.nombre,
        to: gradoId ? `/institucion?nivel=${nivel.id}` : undefined,
      })
    }

    if (grado) {
      items.push({ label: grado.nombre })
    }

    return items
  }

  if (pathname === '/aula') {
    return [{ label: 'Inicio', to: '/' }, { label: 'Aulas' }]
  }

  if (pathname === '/calendarizacion') {
    return [
      { label: 'Inicio', to: '/' },
      { label: 'Años Lectivos', to: '/anio-lectivo' },
      { label: 'Calendarización' },
    ]
  }

  if (pathname === '/anio-lectivo' && params.get('anioTab') === 'horario') {
    return [
      { label: 'Inicio', to: '/' },
      { label: 'Años Lectivos', to: '/anio-lectivo' },
      { label: 'Horario' },
    ]
  }

  if (pathname === '/trayectoria-academica') {
    const items: BreadcrumbItem[] = [{ label: 'Inicio', to: '/' }]
    const matriculaMenu = findMenuByRuta(menus, '/matricula')

    if (matriculaMenu) {
      const cadena: Menu[] = []
      const visitados = new Set<number>()
      let nodo: Menu | undefined = matriculaMenu

      while (nodo && !visitados.has(nodo.id)) {
        visitados.add(nodo.id)
        cadena.unshift(nodo)
        const padreId: number | null = nodo.menu_padre_id
        nodo = padreId ? menus.find((menu) => menu.id === padreId) : undefined
      }

      cadena.forEach((menu, index) => {
        items.push({
          label: menu.nombre,
          to: index === cadena.length - 1 ? '/matricula' : menu.ruta ?? undefined,
        })
      })
    } else {
      items.push({ label: 'Matrículas', to: '/matricula' })
    }

    const trayectoriaMenu = findMenuByRuta(menus, '/trayectoria-academica')
    items.push({ label: trayectoriaMenu?.nombre ?? 'Trayectoria Académica' })
    return items
  }

  if (pathname === '/matricula' && !findMenuByRuta(menus, '/matricula')) {
    return [
      { label: 'Inicio', to: '/' },
      { label: 'Matrículas' },
    ]
  }

  if (pathname === '/preinscripcion/formulario') {
    const base = findMenuByRuta(menus, '/preinscripcion')
    const chain: Menu[] = []
    const visited = new Set<number>()
    let node: Menu | undefined = base
    while (node && !visited.has(node.id)) {
      visited.add(node.id)
      chain.unshift(node)
      node = node.menu_padre_id ? menus.find((menu) => menu.id === node?.menu_padre_id) : undefined
    }
    const items: BreadcrumbItem[] = [{ label: 'Inicio', to: '/' }]
    chain.forEach((menu, index) => {
      items.push({ label: menu.nombre, to: index === chain.length - 1 ? '/preinscripcion' : menu.ruta ?? undefined })
    })
    items.push({ label: 'Formulario Único de Matrícula' })
    return items
  }

  const moduloRoot = rootFromPath(menus, pathname)
  if (moduloRoot) {
    const tab = params.get('moduloTab')
    const child = tab
      ? menus.find((menu) => menu.menu_padre_id === moduloRoot.id && tabId(menu) === tab)
      : undefined
    const items: BreadcrumbItem[] = [
      { label: 'Inicio', to: '/' },
      { label: moduloRoot.nombre, to: tab ? pathname : undefined },
    ]
    if (child) items.push({ label: child.nombre })
    return items
  }

  const current = findMenuByRuta(menus, pathname)
  if (!current) return []

  const chain: Menu[] = []
  const visited = new Set<number>()
  let node: Menu | undefined = current

  while (node && !visited.has(node.id)) {
    visited.add(node.id)
    chain.unshift(node)
    const parentId: number | null = node.menu_padre_id
    node = parentId ? menus.find((menu) => menu.id === parentId) : undefined
  }

  const items: BreadcrumbItem[] = [{ label: 'Inicio', to: '/' }]
  chain.forEach((menu, index) => {
    const isLast = index === chain.length - 1
    items.push({
      label: menu.nombre,
      to: !isLast && menu.ruta ? menu.ruta : undefined,
    })
  })

  return items
}

