interface TabItem {
  id: string
  label: string
}

interface TabNavigationProps {
  items: TabItem[]
  activeId: string
  label: string
  onSelect: (id: string) => void
}

export function TabNavigation({
  items,
  activeId,
  label,
  onSelect,
}: TabNavigationProps) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="mb-6 flex flex-wrap gap-1"
    >
      {items.map((item) => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(item.id)}
            className={`px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'text-zinc-900 underline decoration-2 underline-offset-[7px]'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
