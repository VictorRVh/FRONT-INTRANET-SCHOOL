import { TabNavigation } from './TabNavigation'
import { usePageNavigation } from './PageNavigationContext'

export function PageNavigationMenu() {
  const navigation = usePageNavigation()

  if (!navigation?.tabs.length) return null

  const activeSubmenu = navigation.submenus?.find(
    (submenu) => submenu.parentId === navigation.activeId,
  )
  const activeLabel = navigation.tabs.find(
    (tab) => tab.id === activeSubmenu?.parentId,
  )?.label

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <TabNavigation
        compact
        label="Navegación de la vista"
        items={navigation.tabs}
        activeId={navigation.activeId}
        onSelect={navigation.onSelect}
      />
      {activeSubmenu && (
        <TabNavigation
          compact
          label={`Opciones de ${activeLabel ?? 'la vista actual'}`}
          items={activeSubmenu.tabs}
          activeId={activeSubmenu.activeId}
          onSelect={activeSubmenu.onSelect}
        />
      )}
    </div>
  )
}
