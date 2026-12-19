import type { Menu } from '@/lib/types'

export function slugifyModule(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function hubRuta(name: string): string {
  return `/modulo/${slugifyModule(name)}`
}

export function isTreasuryModule(menu: Menu): boolean {
  return slugifyModule(menu.nombre) === 'tesoreria'
}

export function rootFromPath(menus: Menu[], pathname: string): Menu | undefined {
  const match = /^\/modulo\/([^/]+)\/?$/.exec(pathname)
  if (!match) return undefined

  return menus
    .filter((menu) => menu.menu_padre_id === null)
    .find((menu) => slugifyModule(menu.nombre) === match[1])
}

export function tabId(menu: Menu): string {
  return menu.ruta ? menu.ruta.replace(/^\//, '') : String(menu.id)
}
