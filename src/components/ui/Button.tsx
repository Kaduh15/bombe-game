import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'xl'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-dark active:scale-[0.97]',
  secondary:
    'bg-secondary text-bg shadow-lg shadow-secondary/30 hover:bg-secondary-dark active:scale-[0.97]',
  accent:
    'bg-accent text-bg shadow-lg shadow-accent/30 hover:bg-accent-dark active:scale-[0.97]',
  ghost:
    'bg-surface-2 text-ink hover:bg-surface active:scale-[0.97]',
  danger:
    'bg-error text-white shadow-lg shadow-error/30 hover:opacity-90 active:scale-[0.97]',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
  xl: 'px-8 py-4 text-2xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-2xl font-bold transition-transform duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
