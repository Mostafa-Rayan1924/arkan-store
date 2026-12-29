import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const base =
  'w-full rounded-2xl border border-charcoal/15 bg-white px-4 py-3 text-[0.95rem] text-ink-800 placeholder:text-charcoal-400 transition-colors focus:border-green-600 focus:outline-none disabled:bg-cream-200'

export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="flex items-center gap-1 text-sm font-medium text-ink-800">
        {label}
        {required ? <span className="text-danger">*</span> : null}
      </span>
      {children}
      {error ? <span className="block text-xs text-danger">{error}</span> : hint ? (
        <span className="block text-xs text-charcoal-400">{hint}</span>
      ) : null}
    </label>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return <input ref={ref} className={cn(base, className)} {...rest} />
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...rest }, ref) {
    return <textarea ref={ref} className={cn(base, 'min-h-24 resize-y', className)} {...rest} />
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...rest }, ref) {
    return (
      <select ref={ref} className={cn(base, 'appearance-none bg-white pl-10', className)} {...rest}>
        {children}
      </select>
    )
  },
)
