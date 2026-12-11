import { useEffect, useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { Spinner } from '@/components/ui/Spinner'
import { useRolesSelect } from '@/features/shared/useRolesSelect'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { apiErrorMessage } from '@/lib/http'
import type { Rol } from '@/lib/types'
import { flattenTree, rolesApi } from './api'
import type { MenuRolPivot, MenuTreeNode } from './api'
import {
  collectIds,
  isTecnico,
  noAccess,
  roleArea,
  sameAccess,
  setAccess,
  setPreset,
  visibleRoots,
} from './access'
import type { AccessState, PresetId } from './access'

type MatrixState = Record<number, Record<number, MenuRolPivot>>
type AreaFilter = 'Todas' | 'Dirección' | 'Académica' | 'Bienestar' | 'Admin' | 'Comunidad'
type CheckKey = 'puede_crear' | 'puede_editar' | 'puede_eliminar'

interface PopoverState {
  mode: 'cell' | 'row'
  node: MenuTreeNode
  roleId: number
  top: number
  left: number
  placement: 'top' | 'bottom'
}

const AREA_OPTIONS: AreaFilter[] = [
  'Todas',
  'Dirección',
  'Académica',
  'Bienestar',
  'Admin',
  'Comunidad',
]

const QUICK_OPTIONS: Array<{ id: PresetId; label: string }> = [
  { id: 'none', label: 'Sin acceso' },
  { id: 'read', label: 'Solo Ver' },
  { id: 'operative', label: 'Operar (V+C+E)' },
  { id: 'total', label: 'Total (V+C+E+X)' },
]

const CHECKS: Array<{ key: CheckKey; label: string }> = [
  { key: 'puede_crear', label: 'Crear' },
  { key: 'puede_editar', label: 'Editar' },
  { key: 'puede_eliminar', label: 'Eliminar' },
]

function buildMatrix(tree: MenuTreeNode[], roles: Rol[]): MatrixState {
  const matrix: MatrixState = {}
  for (const { node } of flattenTree(tree)) {
    const row: Record<number, MenuRolPivot> = {}
    for (const rol of roles) {
      const found = node.roles?.find((item) => item.id === rol.id)
      row[rol.id] = found?.pivot ? { ...found.pivot } : { ...noAccess }
    }
    matrix[node.id] = row
  }
  return matrix
}

function labelOf(pivot: MenuRolPivot): { text: string; className: string } {
  if (!pivot.puede_ver) return { text: '—', className: 'text-zinc-300' }
  if (pivot.puede_crear && pivot.puede_editar && pivot.puede_eliminar) {
    return { text: 'T', className: 'bg-zinc-900 text-white' }
  }
  if (pivot.puede_crear && pivot.puede_editar && !pivot.puede_eliminar) {
    return { text: 'E', className: 'bg-zinc-200 text-zinc-800' }
  }
  if (!pivot.puede_crear && !pivot.puede_editar && !pivot.puede_eliminar) {
    return { text: 'V', className: 'bg-zinc-100 text-zinc-700' }
  }
  return { text: '*', className: 'bg-zinc-300 text-zinc-800' }
}

function setKeySubtree(
  state: AccessState,
  node: MenuTreeNode,
  key: CheckKey,
  value: boolean,
): AccessState {
  const next: AccessState = { ...state }
  for (const id of collectIds(node)) {
    const current = next[id] ?? noAccess
    let updated: MenuRolPivot = { ...current, [key]: value }
    if (value) updated = { ...updated, puede_ver: true }
    next[id] = updated
  }
  return next
}

export function MenuMatrixPage() {
  const menuPerms = useMenuPermissions('/roles')
  const canEdit = Boolean(menuPerms?.editar)

  const arbolQuery = useQuery({
    queryKey: ['menus', 'arbol'],
    queryFn: () => rolesApi.arbol(),
  })
  const rolesQuery = useRolesSelect()

  const arbol = arbolQuery.data
  const roles = useMemo(() => rolesQuery.data?.data ?? [], [rolesQuery.data])

  const [matrix, setMatrix] = useState<MatrixState>({})
  const [saved, setSaved] = useState<MatrixState>({})
  const [activeModuleId, setActiveModuleId] = useState<number | null>(null)
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('Todas')
  const [popover, setPopover] = useState<PopoverState | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (!arbol || roles.length === 0) return
    const built = buildMatrix(arbol, roles)
    setMatrix(built)
    setSaved(built)
  }, [arbol, roles])

  const menuIds = useMemo(
    () => (arbol ? flattenTree(arbol).map((item) => item.node.id) : []),
    [arbol],
  )
  const roleIds = useMemo(() => roles.map((rol) => rol.id), [roles])

  const parentMap = useMemo(() => {
    const map: Record<number, MenuTreeNode> = {}
    const walk = (nodes: MenuTreeNode[]) => {
      for (const node of nodes) {
        for (const child of node.hijos ?? []) {
          map[child.id] = node
          walk([child])
        }
      }
    }
    walk(arbol ?? [])
    return map
  }, [arbol])

  const moduleRoots = useMemo(() => visibleRoots(arbol ?? []), [arbol])
  const activeModule =
    moduleRoots.find((node) => node.id === activeModuleId) ?? moduleRoots[0] ?? null
  const activeChildren = activeModule
    ? (activeModule.hijos ?? []).filter((child) => !isTecnico(child))
    : []
  const visibleRows = activeChildren.length > 0 ? activeChildren : activeModule ? [activeModule] : []

  const visibleRoles = useMemo(() => {
    return roles.filter((rol) => {
      if (areaFilter === 'Todas') return true
      const area = roleArea(rol)
      if (areaFilter === 'Admin') return area === 'Administrativa' || area === 'TI'
      return area === areaFilter
    })
  }, [roles, areaFilter])

  const dirtyCells = useMemo(() => {
    const cells: Array<{ menu_id: number; rol_id: number } & MenuRolPivot> = []
    for (const menuId of menuIds) {
      for (const roleId of roleIds) {
        const current = matrix[menuId]?.[roleId] ?? noAccess
        const previous = saved[menuId]?.[roleId] ?? noAccess
        if (!sameAccess(current, previous)) {
          cells.push({ menu_id: menuId, rol_id: roleId, ...current })
        }
      }
    }
    return cells
  }, [matrix, saved, menuIds, roleIds])

  useEffect(() => {
    if (!popover) return
    const close = () => setPopover(null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [popover])

  const saveMutation = useMutation({
    mutationFn: (vars: {
      cells: Array<{ menu_id: number; rol_id: number } & MenuRolPivot>
      snapshot: MatrixState
    }) => rolesApi.bulkSync(vars.cells),
    onSuccess: (_data, vars) => {
      setSaved(vars.snapshot)
      setSaveError(null)
      setPopover(null)
    },
    onError: (error) => setSaveError(apiErrorMessage(error)),
  })

  function updateCell(
    node: MenuTreeNode,
    roleId: number,
    mutate: (state: AccessState) => AccessState,
  ) {
    setMatrix((prev) => {
      const state: AccessState = {}
      for (const menuId of menuIds) {
        state[menuId] = prev[menuId]?.[roleId] ?? noAccess
      }

      let next = mutate(state)

      const parent = parentMap[node.id]
      if (parent) {
        const siblings = parent.hijos ?? []
        const anyVer = siblings.some((child) => next[child.id]?.puede_ver)
        const current = next[parent.id] ?? noAccess
        next = {
          ...next,
          [parent.id]: anyVer
            ? { ...current, puede_ver: true }
            : {
                ...current,
                puede_ver: false,
                puede_crear: false,
                puede_editar: false,
                puede_eliminar: false,
              },
        }
      }

      const updated: MatrixState = { ...prev }
      for (const [id, pivot] of Object.entries(next)) {
        const menuId = Number(id)
        updated[menuId] = { ...(updated[menuId] ?? {}), [roleId]: pivot }
      }
      return updated
    })
  }

  function openPopover(
    event: MouseEvent<HTMLElement>,
    mode: 'cell' | 'row',
    node: MenuTreeNode,
    roleId: number,
  ) {
    const rect = event.currentTarget.getBoundingClientRect()
    const width = 224
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8)
    const placement: 'top' | 'bottom' = rect.top < 280 ? 'bottom' : 'top'
    setPopover({
      mode,
      node,
      roleId,
      left,
      top: placement === 'top' ? rect.top - 8 : rect.bottom + 8,
      placement,
    })
  }

  function applyPreset(node: MenuTreeNode, roleId: number, preset: PresetId) {
    if (!canEdit) return
    updateCell(node, roleId, (state) => setPreset(state, node, preset))
  }

  function applyCheck(node: MenuTreeNode, roleId: number, key: CheckKey, value: boolean) {
    if (!canEdit) return
    updateCell(node, roleId, (state) => {
      if ((node.hijos?.length ?? 0) > 0) return setKeySubtree(state, node, key, value)
      return setAccess(state, node, key, value)
    })
  }

  function applyToPopover(preset: PresetId) {
    if (!popover) return
    if (popover.mode === 'cell') {
      applyPreset(popover.node, popover.roleId, preset)
    } else {
      for (const menu of visibleRows) applyPreset(menu, popover.roleId, preset)
    }
    setPopover(null)
  }

  function applyCheckToPopover(key: CheckKey, value: boolean) {
    if (!popover) return
    if (popover.mode === 'cell') {
      applyCheck(popover.node, popover.roleId, key, value)
    } else {
      for (const menu of visibleRows) applyCheck(menu, popover.roleId, key, value)
    }
  }

  function checkedFor(key: CheckKey): boolean {
    if (!popover) return false
    if (popover.mode === 'cell') return matrix[popover.node.id]?.[popover.roleId]?.[key] ?? false
    return visibleRows.every((menu) => matrix[menu.id]?.[popover.roleId]?.[key])
  }

  function handleSave() {
    if (dirtyCells.length === 0) return
    saveMutation.mutate({ cells: dirtyCells, snapshot: matrix })
  }

  if (arbolQuery.isLoading || rolesQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    )
  }

  if (arbolQuery.isError) {
    return <ListError error={arbolQuery.error} onRetry={() => void arbolQuery.refetch()} />
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Roles y permisos
        </h1>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-sm text-zinc-600">
            Área:
            <select
              value={areaFilter}
              onChange={(event) => setAreaFilter(event.target.value as AreaFilter)}
              className="h-8 rounded-lg border-0 bg-zinc-100 px-3 text-sm text-zinc-700 focus:bg-white focus:outline-2 focus:outline-offset-1 focus:outline-zinc-400"
            >
              {AREA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canEdit || dirtyCells.length === 0 || saveMutation.isPending}
            className="h-8 rounded-lg bg-zinc-900 px-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saveMutation.isPending
              ? 'Guardando…'
              : dirtyCells.length > 0
                ? `Guardar (${dirtyCells.length})`
                : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {saveError && (
        <div className="mb-3">
          <FormError error={new Error(saveError)} />
        </div>
      )}

      <div className="mb-2 flex flex-wrap gap-1">
        {moduleRoots.map((root) => {
          const selected = root.id === activeModule?.id
          return (
            <button
              key={root.id}
              type="button"
              onClick={() => {
                setActiveModuleId(root.id)
                setPopover(null)
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                selected
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {root.nombre}
            </button>
          )
        })}
      </div>

      <p className="mb-2 text-[11px] text-zinc-500">
        — Sin acceso · V Ver · E Editar · T Total · * Personalizado · Clic en el rol = aplicar a
        todos los menús
      </p>

      <div
        className="overflow-y-auto rounded-sm border border-black/5 bg-white"
        style={{ maxHeight: 'calc(100vh - 250px)' }}
      >
        <table className="w-full table-fixed border-collapse text-sm">
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky top-0 left-0 z-30 w-40 bg-white px-2 py-2 text-left text-xs font-semibold tracking-wide text-zinc-500 uppercase"
              >
                Rol
              </th>
              {visibleRows.map((menu) => (
                <th
                  key={menu.id}
                  scope="col"
                  className="sticky top-0 z-20 bg-white px-1 py-2 align-bottom"
                >
                  <span className="line-clamp-2 block break-words text-[11px] leading-tight font-medium text-zinc-600">
                    {menu.nombre}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 || visibleRoles.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(1, visibleRows.length + 1)}
                  className="px-3 py-8 text-center text-sm text-zinc-500"
                >
                  {visibleRoles.length === 0 ? 'No hay roles en esta área.' : 'No hay menús.'}
                </td>
              </tr>
            ) : (
              visibleRoles.map((rol) => (
                <tr key={rol.id} className="border-t border-black/5">
                  <td className="sticky left-0 z-10 bg-white px-2 py-1.5">
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={(event) =>
                        openPopover(event, 'row', activeModule ?? visibleRows[0], rol.id)
                      }
                      className="w-full text-left text-xs leading-tight font-medium text-zinc-700 hover:text-zinc-900 disabled:cursor-not-allowed"
                    >
                      <span className="block break-words">{rol.nombre}</span>
                      <span className="block text-[10px] font-normal text-zinc-400">
                        {roleArea(rol)}
                      </span>
                    </button>
                  </td>
                  {visibleRows.map((menu) => {
                    const pivot = matrix[menu.id]?.[rol.id] ?? noAccess
                    const label = labelOf(pivot)
                    return (
                      <td key={menu.id} className="px-1 py-1.5 text-center align-middle">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={(event) => openPopover(event, 'cell', menu, rol.id)}
                          className={`inline-flex size-7 items-center justify-center rounded-md text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${label.className}`}
                        >
                          {label.text}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {popover && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPopover(null)} />
          <div
            className="fixed z-50 w-56 rounded-sm border border-black/10 bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,.06)]"
            style={{
              left: popover.left,
              top: popover.top,
              transform: popover.placement === 'top' ? 'translateY(-100%)' : undefined,
            }}
          >
            <p className="px-1 pb-1.5 text-[11px] font-semibold text-zinc-500">
              {popover.mode === 'row'
                ? `Todo ${activeModule?.nombre ?? 'el módulo'}`
                : popover.node.nombre}{' '}
              · {roles.find((rol) => rol.id === popover.roleId)?.nombre ?? ''}
            </p>
            <div className="grid grid-cols-2 gap-1">
              {QUICK_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => applyToPopover(option.id)}
                  className="rounded-lg bg-zinc-100 px-2 py-1.5 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200"
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="mt-2 border-t border-black/5 pt-1.5">
              {CHECKS.map((check) => (
                <label
                  key={check.key}
                  className="flex cursor-pointer items-center gap-2 px-1 py-1 text-xs text-zinc-700"
                >
                  <input
                    type="checkbox"
                    checked={checkedFor(check.key)}
                    onChange={(event) => applyCheckToPopover(check.key, event.target.checked)}
                    className="size-3.5 accent-zinc-900"
                  />
                  {check.label}
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
