import { useEffect, useRef, useState } from 'react'
import { CaretDown } from '@phosphor-icons/react'

interface TabItem {
  id: string
  label: string
}

interface TabNavigationProps {
  items: TabItem[]
  activeId: string
  label: string
  onSelect: (id: string) => void
  compact?: boolean
  scrollable?: boolean
}

export function TabNavigation({
  items,
  activeId,
  label,
  onSelect,
  compact = false,
  scrollable = false,
}: TabNavigationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const [overflow, setOverflow] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    const measurement = measureRef.current
    if (!compact || !container || !measurement) return

    const updateOverflow = () => setOverflow(measurement.scrollWidth > container.clientWidth)
    updateOverflow()

    const observer = new ResizeObserver(updateOverflow)
    observer.observe(container)
    observer.observe(measurement)
    return () => observer.disconnect()
  }, [compact, items])

  useEffect(() => {
    if (!open) return

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    cancelClose()
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 180)
  }

  const visibleItems = compact && overflow ? [] : items

  return (
    <>
      {compact && (
        <div
          ref={measureRef}
          aria-hidden
          className="pointer-events-none invisible absolute flex whitespace-nowrap"
        >
          {items.map((item) => (
            <span key={item.id} className="shrink-0 px-2 py-2 text-sm font-medium">
              {item.label}
            </span>
          ))}
        </div>
      )}
      <div
        ref={containerRef}
        role="tablist"
        aria-label={label}
        onMouseEnter={() => {
          cancelClose()
          if (overflow) setOpen(true)
        }}
        onMouseLeave={scheduleClose}
        className={
          compact
            ? 'relative flex w-full items-center justify-center gap-2'
            : scrollable
              ? 'flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto'
              : 'mb-6 flex flex-wrap gap-2'
        }
      >
      {visibleItems.map((item) => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(item.id)}
            className={`shrink-0 whitespace-nowrap px-2 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'text-gray-900 underline decoration-2 underline-offset-[7px]'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            {item.label}
          </button>
        )
      })}
        {compact && overflow && (
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="flex shrink-0 items-center gap-2 px-2 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-gray-900"
          >
            Más
            <CaretDown size={16} className={open ? 'rotate-180' : undefined} />
          </button>
        )}
        {open && overflow && (
          <div
            role="menu"
            className="absolute top-10 left-1/2 z-50 grid max-h-72 w-full -translate-x-1/2 grid-cols-3 gap-2 overflow-y-auto rounded-lg border border-gray-100 bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,.08)]"
          >
            {items.map((item) => {
              const isActive = item.id === activeId
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelect(item.id)
                    setOpen(false)
                  }}
                  className={`w-full min-w-0 px-4 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? 'font-medium text-gray-900 underline decoration-2 underline-offset-[5px]'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
