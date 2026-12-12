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
      className="flex size-6 items-center justify-center rounded-md text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
    >
      {children}
    </button>
  )
}
