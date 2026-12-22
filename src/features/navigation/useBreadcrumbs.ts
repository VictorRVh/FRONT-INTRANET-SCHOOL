import { useQuery } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { docenteApi, institucionApi } from '@/features/shared/api'
import { findMenuByRuta, useAuthStore } from '@/stores/auth'
import type { Menu } from '@/lib/types'
import { rootFromPath, tabId } from './modulos'

export function useBreadcrumbs(): BreadcrumbItem[] {
  const { pathname, search } = useLocation()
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

  const gruposDocenteQuery = useQuery({
    queryKey: ['docente', 'grupos'],
    queryFn: docenteApi.grupos,
    enabled: pathname === '/docente/grupos',
  })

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

  if (pathname === '/docente/grupos') {
    const grupoId = Number(params.get('grupo')) || 0
    const grupo = gruposDocenteQuery.data?.find((item) => item.grupo_id === grupoId)
    const docenteTab = params.get('docenteTab') ?? (grupoId > 0 ? 'estudiantes' : 'aulas')
    const asistenciaTab = params.get('asistenciaTab') ?? 'lista'
    const evaluacionTab = params.get('evaluacionTab') ?? 'internas'
    const etiquetasAsistencia: Record<string, string> = {
      lista: 'Tomar lista',
      resumen: 'Resumen del mes',
      avisos: 'Avisos a Dirección',
    }
    const etiquetasNotas: Record<string, string> = {
      internas: 'Notas internas',
      competencias: 'Por competencia',
      informe: 'Informe del periodo',
    }
    const etiquetaVista =
      grupoId === 0
        ? undefined
        : docenteTab === 'asistencia'
          ? etiquetasAsistencia[asistenciaTab] ?? 'Tomar lista'
          : docenteTab === 'notas'
            ? etiquetasNotas[evaluacionTab] ?? 'Notas internas'
            : {
                resumen: 'Resumen',
                tutoria: 'Tutoría',
              }[docenteTab]
    const items: BreadcrumbItem[] = [
      { label: 'Inicio', to: '/' },
      {
        label: 'Mis Secciones',
        to: grupoId > 0 ? '/docente/grupos' : undefined,
      },
    ]

    if (grupoId > 0 && grupo) {
      const etiquetaGrupo = `${grupo.curso} · ${grupo.aula}`
      items.push({
        label: etiquetaGrupo,
        to:
          docenteTab === 'estudiantes'
            ? undefined
            : `/docente/grupos?grupo=${grupoId}&docenteTab=estudiantes`,
      })
    }

    if (etiquetaVista && (grupoId === 0 || docenteTab !== 'estudiantes')) {
      items.push({ label: etiquetaVista })
    }

    return items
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

