import { deleteOne, fetchList, storeOne, updateOne } from '@/features/shared/api'
import { http } from '@/lib/http'
import type { ListQuery } from '@/features/shared/useList'
import type { Envelope, Paginated } from '@/lib/types'

export interface RolCompleto {
  id: number
  nombre: string
  slug: string
  descripcion: string | null
  area?: string | null
  nivel_privilegio: number
  es_sistema: boolean
}

export interface RolFormPayload {
  nombre: string
  slug: string
  descripcion: string | null
  area?: string | null
  nivel_privilegio: number
  es_sistema: boolean
}

export interface MenuRolPivot {
  puede_ver: boolean
  puede_crear: boolean
  puede_editar: boolean
  puede_eliminar: boolean
}

export interface MenuRolAsignado {
  id: number
  nombre: string
  slug: string
  area?: string | null
  nivel_privilegio: number
  pivot?: MenuRolPivot
}

export interface MenuTreeNode {
  id: number
  menu_padre_id?: number
  nombre: string
  icono?: string
  ruta?: string
  orden: number
  es_visible: boolean
  es_tecnico?: boolean | number
  roles?: MenuRolAsignado[]
  hijos?: MenuTreeNode[]
}

export interface SyncRoleRow {
  rol_id: number
  puede_ver: boolean
  puede_crear: boolean
  puede_editar: boolean
  puede_eliminar: boolean
}

export const rolesApi = {
  list: (query: ListQuery): Promise<Paginated<RolCompleto>> => fetchList<RolCompleto>('rol', query),
  store: (payload: RolFormPayload) => storeOne<RolCompleto>('rol', payload),
  update: (id: number, payload: RolFormPayload) => updateOne<RolCompleto>('rol', { ...payload, id }),
  remove: (id: number) => deleteOne('rol', id),
  arbol: async (): Promise<MenuTreeNode[]> => {
    const { data } = await http.post<Envelope<MenuTreeNode[]>>('/menu/arbol')
    return data.data
  },
  syncRoles: async (menuId: number, roles: SyncRoleRow[]): Promise<void> => {
    await http.post<Envelope<null>>('/menu/sync-roles', { menu_id: menuId, roles })
  },
  syncRole: async (rolId: number, menus: Array<{ menu_id: number } & MenuRolPivot>): Promise<void> => {
    await http.post<Envelope<null>>('/menu/sync-role', { rol_id: rolId, menus })
  },
  cloneRole: async (fromRolId: number, toRolId: number, mode: 'replace' | 'merge' = 'replace'): Promise<void> => {
    await http.post<Envelope<null>>('/menu/clone-role', {
      from_rol_id: fromRolId,
      to_rol_id: toRolId,
      mode,
    })
  },
  batchApply: async (
    menuId: number,
    rolIds: number[],
    permisos: MenuRolPivot,
  ): Promise<void> => {
    await http.post<Envelope<null>>('/menu/batch-apply', {
      menu_id: menuId,
      rol_ids: rolIds,
      ...permisos,
    })
  },
  bulkSync: async (
    cells: Array<{ menu_id: number; rol_id: number } & MenuRolPivot>,
  ): Promise<void> => {
    await http.post<Envelope<null>>('/menu/bulk-sync', { cells })
  },
}

export function flattenTree(nodes: MenuTreeNode[], depth = 0): Array<{ node: MenuTreeNode; depth: number }> {
  return nodes.flatMap((node) => [
    { node, depth },
    ...flattenTree(node.hijos ?? [], depth + 1),
  ])
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
