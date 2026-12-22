import { createContext, useContext } from 'react'

export interface PageNavigationTab {
  id: string
  label: string
}

export interface PageNavigationSubmenu {
  parentId: string
  tabs: PageNavigationTab[]
  activeId: string
  onSelect: (id: string) => void
}

export interface PageNavigationValue {
  tabs: PageNavigationTab[]
  activeId: string
  onSelect: (id: string) => void
  placement: 'header' | 'aside'
  submenus?: PageNavigationSubmenu[]
}

const PageNavigationContext = createContext<PageNavigationValue | null>(null)

export const PageNavigationProvider = PageNavigationContext.Provider

export function usePageNavigation() {
  return useContext(PageNavigationContext)
}
