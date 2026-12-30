import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/utils/cn'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  loading?: boolean
}

export function Button({
  children,
  className,
  disabled = false,
  loading = false,
  type = 'button',
  'aria-busy': ariaBusy,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || ariaBusy}
      className={cn('relative inline-flex items-center justify-center', className)}
    >
      <span className={cn('inline-flex items-center justify-center', loading && 'opacity-0')}>
        {children}
      </span>
      {loading && (
        <span
          aria-hidden="true"
          className="absolute size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
        />
      )}
    </button>
  )
}
