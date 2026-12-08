import type { ReactNode } from 'react'

interface ActionButtonProps {
  label: string
  onClick: () => void
  children: ReactNode
}

export function ActionButton({ label, onClick, children }: ActionButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-none text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
    >
      {children}
    </button>
  )
}
