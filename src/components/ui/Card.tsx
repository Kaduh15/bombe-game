import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl bg-surface p-6 shadow-lg shadow-black/20 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
