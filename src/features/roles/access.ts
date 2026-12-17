import type { MenuRolPivot, MenuTreeNode } from '@/features/shared/api'

export type AccessKey = keyof MenuRolPivot
export type AccessState = Record<number, MenuRolPivot>
export type PresetId = 'none' | 'read' | 'operative' | 'total'

export const noAccess: MenuRolPivot = {
  puede_ver: false,
  puede_crear: false,
  puede_editar: false,
  puede_eliminar: false,
}

export const PRESETS: Array<{ id: PresetId; label: string; short: string }> = [
  { id: 'none', label: 'Sin acceso', short: '—' },
  { id: 'read', label: 'Solo lectura', short: 'V' },
  { id: 'operative', label: 'Operativo', short: 'VCE' },
  { id: 'total', label: 'Control total', short: 'VCEX' },
]

export const ACTION_KEYS: Array<{ key: AccessKey; letter: string; label: string }> = [
  { key: 'puede_crear', letter: 'C', label: 'Crear' },
  { key: 'puede_editar', letter: 'E', label: 'Editar' },
  { key: 'puede_eliminar', letter: 'X', label: 'Eliminar' },
]

export const AREA_ORDER = [
  'Dirección',
  'Académica',
  'Bienestar',
  'Administrativa',
  'TI',
  'Comunidad',
  'Sin área',
]

export function presetAccess(preset: PresetId): MenuRolPivot {
  switch (preset) {
    case 'read':
      return { puede_ver: true, puede_crear: false, puede_editar: false, puede_eliminar: false }
    case 'operative':
      return { puede_ver: true, puede_crear: true, puede_editar: true, puede_eliminar: false }
    case 'total':
      return { puede_ver: true, puede_crear: true, puede_editar: true, puede_eliminar: true }
    default:
      return { ...noAccess }
  }
}

export function isTecnico(node: MenuTreeNode): boolean {
  return Boolean(node.es_tecnico)
}

export function visibleRoots(tree: MenuTreeNode[]): MenuTreeNode[] {
  return tree.filter(
    (node) => !isTecnico(node) && ((node.hijos?.length ?? 0) > 0 || Boolean(node.ruta)),
  )
}

export function collectIds(node: MenuTreeNode): number[] {
  return [node.id, ...(node.hijos ?? []).flatMap(collectIds)]
}

export function buildRoleAccess(tree: MenuTreeNode[], rolId: number): AccessState {
  const state: AccessState = {}
  const walk = (nodes: MenuTreeNode[]) => {
    for (const node of nodes) {
      const rol = node.roles?.find((item) => item.id === rolId)
      state[node.id] = rol?.pivot ? { ...rol.pivot } : { ...noAccess }
      walk(node.hijos ?? [])
    }
  }
  walk(tree)
  return state
}

export function sameAccess(a: MenuRolPivot, b: MenuRolPivot): boolean {
  return (
    a.puede_ver === b.puede_ver &&
    a.puede_crear === b.puede_crear &&
    a.puede_editar === b.puede_editar &&
    a.puede_eliminar === b.puede_eliminar
  )
}

export function countDiffs(current: AccessState, saved: AccessState): number {
  const ids = new Set([...Object.keys(current), ...Object.keys(saved)].map(Number))
  let total = 0
  for (const id of ids) {
    if (!sameAccess(current[id] ?? noAccess, saved[id] ?? noAccess)) total += 1
  }
  return total
}

export function setAccess(
  state: AccessState,
  node: MenuTreeNode,
  key: AccessKey,
  value: boolean,
): AccessState {
  const next: AccessState = { ...state }
  const current = next[node.id] ?? noAccess
  let updated: MenuRolPivot = { ...current, [key]: value }

  if (key === 'puede_ver') {
    if (!value) {
      updated = { ...updated, puede_crear: false, puede_editar: false, puede_eliminar: false }
    }
    for (const id of collectIds(node)) {
      if (id === node.id) continue
      const child = next[id] ?? noAccess
      next[id] = value
        ? { ...child, puede_ver: true }
        : { ...child, puede_ver: false, puede_crear: false, puede_editar: false, puede_eliminar: false }
    }
  } else if (value) {
    updated = { ...updated, puede_ver: true }
  }

  next[node.id] = updated
  return next
}

export function setPreset(state: AccessState, node: MenuTreeNode, preset: PresetId): AccessState {
  const next: AccessState = { ...state }
  const value = presetAccess(preset)
  for (const id of collectIds(node)) {
    next[id] = { ...value }
  }
  return next
}

export function roleArea(rol: { area?: string | null }): string {
  const area = rol.area?.trim()
  return area && area.length > 0 ? area : 'Sin área'
}

export function groupByArea<T extends { area?: string | null }>(
  items: T[],
): Array<{ area: string; items: T[] }> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const area = roleArea(item)
    const bucket = groups.get(area) ?? []
    bucket.push(item)
    groups.set(area, bucket)
  }
  return [...groups.entries()]
    .sort((a, b) => {
      const ia = AREA_ORDER.indexOf(a[0])
      const ib = AREA_ORDER.indexOf(b[0])
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    })
    .map(([area, list]) => ({ area, items: list }))
}

