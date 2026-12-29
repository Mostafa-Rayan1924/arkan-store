import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'gold' | 'dark' | 'outline' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'icon'

const variants: Record<Variant, string> = {
  primary: 'bg-green-600 text-white hover:bg-green-700 shadow-[0_10px_24px_-14px_rgba(53,96,79,0.9)]',
  gold: 'bg-gold-600 text-white hover:bg-gold-700 shadow-[0_10px_24px_-14px_rgba(150,112,47,0.9)]',
  dark: 'bg-charcoal text-cream hover:bg-ink-800',
  outline: 'border border-charcoal/20 bg-white text-ink-800 hover:border-green-600 hover:text-green-700',
  ghost: 'text-charcoal hover:bg-cream-200',
  danger: 'bg-danger text-white hover:bg-[#98291f]',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-5 text-[0.95rem] gap-2',
  lg: 'h-13 px-7 text-base gap-2.5',
  icon: 'h-10 w-10 justify-center',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  children?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium transition-all duration-200',
        'disabled:cursor-not-allowed disabled:opacity-55 active:scale-[0.985]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </button>
  )
})
