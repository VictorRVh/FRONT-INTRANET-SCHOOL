import { findMenuByRuta, useAuthStore } from '@/stores/auth'
import type { PermisoMenu } from '@/lib/types'

export function useMenuPermissions(ruta: string): PermisoMenu | null {
  const menus = useAuthStore((state) => state.menus)
  return findMenuByRuta(menus, ruta)?.permisos ?? null
}
