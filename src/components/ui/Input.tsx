import type { ComponentPropsWithRef } from 'react'

export type InputProps = ComponentPropsWithRef<'input'>

export function Input({ type = 'text', ...props }: InputProps) {
  return <input {...props} type={type} />
}
