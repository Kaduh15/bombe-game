import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, id, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-sm font-semibold text-ink-muted">
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={`min-h-[44px] rounded-xl border-2 border-surface-2 bg-bg-light px-3 py-2 text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none ${className}`}
        {...props}
      />
    </div>
  )
}
