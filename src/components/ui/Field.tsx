import { useId, type ReactNode } from 'react'

export type FieldControlProps = {
  id: string
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
}

export type FieldProps = {
  id?: string
  label: string
  description?: string
  error?: string
  invalid?: boolean
  'aria-describedby'?: string
  className?: string
  labelClassName?: string
  descriptionClassName?: string
  errorClassName?: string
  children: (controlProps: FieldControlProps) => ReactNode
}

export function Field({
  id,
  label,
  description,
  error,
  invalid = false,
  'aria-describedby': externalDescription,
  className,
  labelClassName,
  descriptionClassName,
  errorClassName,
  children,
}: FieldProps) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const descriptionId = `${controlId}-description`
  const errorId = `${controlId}-error`
  const describedBy =
    [externalDescription, description && descriptionId, error && errorId]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={controlId} className={labelClassName}>
        {label}
      </label>
      {children({
        id: controlId,
        'aria-describedby': describedBy,
        'aria-invalid': invalid || Boolean(error) ? true : undefined,
      })}
      {description && (
        <p id={descriptionId} className={descriptionClassName}>
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} className={errorClassName}>
          {error}
        </p>
      )}
    </div>
  )
}
