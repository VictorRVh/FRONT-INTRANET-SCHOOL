import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div className={`rounded-lg border border-line-soft bg-white shadow-[0_4px_16px_rgba(0,0,0,.04)] ${className}`} {...props}>
      {children}
    </div>
  )
}
