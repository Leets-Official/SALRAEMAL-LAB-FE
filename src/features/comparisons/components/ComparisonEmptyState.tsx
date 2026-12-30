import type { ReactNode } from 'react'

export type ComparisonEmptyStateProps = {
  title: string
  description: string
  children?: ReactNode
}

export function ComparisonEmptyState({ title, description, children }: ComparisonEmptyStateProps) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-6 py-12 text-center break-keep">
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  )
}
