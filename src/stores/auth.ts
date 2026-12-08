import { create } from 'zustand'
import { TOKEN_KEY } from '@/lib/http'
import type { Menu, Usuario } from '@/lib/types'

interface AuthState {
  token: string | null
  usuario: Usuario | null
  menus: Menu[]
  setToken: (token: string) => void
  setSession: (usuario: Usuario) => void
  clearSession: () => void
}

function readToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readToken(),
  usuario: null,
  menus: [],
  setToken: (token) => {
    localStorage.setItem(TOKEN_KEY, token)
    set({ token })
  },
  setSession: (usuario) => {
    set({ usuario, menus: usuario.menus ?? [] })
  },
  clearSession: () => {
    localStorage.removeItem(TOKEN_KEY)
    set({ token: null, usuario: null, menus: [] })
  },
}))

export function rootMenus(menus: Menu[]): Menu[] {
  return menus
    .filter((menu) => menu.menu_padre_id === null)
    .sort((a, b) => a.orden - b.orden)
}

export function childMenus(menus: Menu[], parentId: number): Menu[] {
  return menus
    .filter((menu) => menu.menu_padre_id === parentId)
    .sort((a, b) => a.orden - b.orden)
}

export function visibleChildren(menus: Menu[], parentId: number): Menu[] {
  return childMenus(menus, parentId).filter((menu) => menu.permisos.ver)
}

export function visibleRoots(menus: Menu[]): Menu[] {
  return rootMenus(menus).filter(
    (menu) =>
      menu.permisos.ver ||
      visibleChildren(menus, menu.id).length > 0,
  )
}

export function findMenuByRuta(menus: Menu[], ruta: string): Menu | undefined {
  return menus.find((menu) => menu.ruta === ruta)
}

export function firstAllowedRuta(menus: Menu[]): string | null {
  const dashboard = findMenuByRuta(menus, '/dashboard')
  if (dashboard?.permisos.ver) return '/dashboard'
  const first = menus
    .filter((menu) => menu.ruta && menu.permisos.ver)
    .sort((a, b) => a.orden - b.orden)[0]
  return first?.ruta ?? null
}
