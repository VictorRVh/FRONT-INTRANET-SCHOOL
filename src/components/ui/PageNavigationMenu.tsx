import { useId, useState } from 'react'
import { CaretDown } from '@phosphor-icons/react'
import { TabNavigation } from './TabNavigation'
import { usePageNavigation } from './PageNavigationContext'

interface PageNavigationMenuProps {
  orientation: 'horizontal' | 'vertical'
}

export function PageNavigationMenu({ orientation }: PageNavigationMenuProps) {
  const navigation = usePageNavigation()
  const [accordionState, setAccordionState] = useState({
    activeId: '',
    expandedParentId: '',
  })
  const submenuId = useId()

  if (!navigation?.tabs.length) return null

  const submenus = navigation.submenus ?? []
  const selectedParentHasSubmenu = submenus.some(
    (submenu) => submenu.parentId === navigation.activeId,
  )
  const defaultExpandedParentId = selectedParentHasSubmenu ? navigation.activeId : ''
  const expandedParentId =
    accordionState.activeId === navigation.activeId
      ? accordionState.expandedParentId
      : defaultExpandedParentId

  const selectParentTab = (id: string) => {
    const hasSubmenu = submenus.some((submenu) => submenu.parentId === id)
    if (id === navigation.activeId && hasSubmenu) {
      setAccordionState({
        activeId: id,
        expandedParentId: expandedParentId === id ? '' : id,
      })
      return
    }

    navigation.onSelect(id)
    setAccordionState({ activeId: id, expandedParentId: hasSubmenu ? id : '' })
  }

  const toggleSubmenu = (parentId: string) => {
    setAccordionState({
      activeId: navigation.activeId,
      expandedParentId: expandedParentId === parentId ? '' : parentId,
    })
  }

  if (orientation === 'horizontal') {
    const activeSubmenu = submenus.find(
      (submenu) => submenu.parentId === navigation.activeId,
    )
    const expanded = activeSubmenu?.parentId === expandedParentId

    return (
      <>
        <div className="border-b border-gray-100">
          <TabNavigation
            scrollable
            label="Navegación de sección"
            items={navigation.tabs}
            activeId={navigation.activeId}
            onSelect={selectParentTab}
          />
        </div>
        {activeSubmenu && (
          <div className="mt-2 border-l border-gray-100 pl-4">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${submenuId}-mobile-${activeSubmenu.parentId}`}
              onClick={() => toggleSubmenu(activeSubmenu.parentId)}
              className="flex h-8 w-full items-center justify-between gap-2 rounded px-2 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Opciones de {navigation.tabs.find((tab) => tab.id === activeSubmenu.parentId)?.label}
              <CaretDown
                size={16}
                className={`transition-transform duration-200 ease-out motion-reduce:transition-none ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        )}
        {submenus.map((submenu) => {
          const submenuExpanded = submenu.parentId === expandedParentId
          return (
            <div
              key={submenu.parentId}
              id={`${submenuId}-mobile-${submenu.parentId}`}
              aria-hidden={!submenuExpanded}
              className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                submenuExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="ml-6 min-h-0 overflow-hidden border-l border-gray-100 pl-2">
                {submenu.tabs.map((tab) => {
                  const active = tab.id === submenu.activeId
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      tabIndex={submenuExpanded ? 0 : -1}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => submenu.onSelect(tab.id)}
                      className={`flex h-8 items-center border-l-2 px-4 text-left text-sm ${
                        active
                          ? 'border-gray-900 font-medium text-gray-900'
                          : 'border-transparent text-gray-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </>
    )
  }

  return (
    <nav aria-label="Navegación de sección">
      <div className="flex flex-col">
        {navigation.tabs.map((tab) => {
          const active = tab.id === navigation.activeId
          const submenu = submenus.find((item) => item.parentId === tab.id)
          const expanded = expandedParentId === tab.id
          const panelId = `${submenuId}-${tab.id}`

          return (
            <div key={tab.id}>
              <div className="flex w-full items-center justify-between rounded hover:bg-gray-50">
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  aria-expanded={submenu ? expanded : undefined}
                  aria-controls={submenu ? panelId : undefined}
                  onClick={() => selectParentTab(tab.id)}
                  className={`flex h-8 min-w-0 flex-1 items-center rounded px-4 text-left text-sm transition-colors ${
                    active
                      ? 'font-semibold text-gray-900'
                      : 'text-gray-700 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
                {submenu && (
                  <button
                    type="button"
                    aria-label={`${expanded ? 'Ocultar' : 'Mostrar'} opciones de ${tab.label}`}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => toggleSubmenu(tab.id)}
                    className="flex size-8 shrink-0 items-center justify-center rounded text-gray-600 hover:text-gray-900"
                  >
                    <CaretDown
                      size={16}
                      className={`transition-transform duration-200 ease-out motion-reduce:transition-none ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
              {submenu && (
                <div
                  id={panelId}
                  aria-hidden={!expanded}
                  className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                    expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="ml-4 min-h-0 overflow-hidden border-l border-gray-200 pl-2">
                    {submenu.tabs.map((child) => {
                      const childActive = child.id === submenu.activeId
                      return (
                        <button
                          key={child.id}
                          type="button"
                          tabIndex={expanded ? 0 : -1}
                          aria-current={childActive ? 'page' : undefined}
                          onClick={() => submenu.onSelect(child.id)}
                          className={`flex h-8 w-full items-center border-l-2 px-4 text-left text-sm transition-colors ${
                            childActive
                              ? 'border-gray-900 bg-gray-50 font-medium text-gray-900'
                              : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          {child.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </nav>
  )
}
