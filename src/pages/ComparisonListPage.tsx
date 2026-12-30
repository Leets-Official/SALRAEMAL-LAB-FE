import { Fragment, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { ComparisonCard } from '@/features/comparisons/components/ComparisonCard'
import { STATUS_LABEL } from '@/features/comparisons/constants'
import { mockComparisons } from '@/features/comparisons/mock-comparisons'
import type { ComparisonStatus } from '@/features/comparisons/types'
import { cn } from '@/utils/cn'

type ComparisonFilter = 'all' | ComparisonStatus

const FILTERS: { value: ComparisonFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'draft', label: STATUS_LABEL.draft },
  { value: 'published', label: STATUS_LABEL.published },
]

export default function ComparisonListPage() {
  const [filter, setFilter] = useState<ComparisonFilter>('all')
  const comparisons = mockComparisons.filter(({ status }) => filter === 'all' || status === filter)

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-12">
      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-xl font-bold text-gray-900 md:text-2xl">내 비교 페이지</h1>
        <Link
          className="inline-flex h-11 w-full items-center justify-center gap-1 rounded-md bg-gray-900 px-5 text-sm text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 md:w-auto"
          to="/comparisons/edit"
        >
          <span aria-hidden="true">+</span>새 비교 페이지
        </Link>
      </header>
      <div role="group" aria-label="상태 필터" className="mb-4 flex items-center gap-3">
        {FILTERS.map(({ value, label }, index) => (
          <Fragment key={value}>
            {index > 0 && <span aria-hidden="true" className="h-3 w-px bg-gray-300" />}
            <Button
              aria-pressed={filter === value}
              className={cn(
                'min-h-9 rounded-sm px-1 text-sm text-gray-500 focus-visible:outline-2 focus-visible:outline-gray-900',
                filter === value && 'font-semibold text-gray-900',
              )}
              onClick={() => setFilter(value)}
            >
              {label}
            </Button>
          </Fragment>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {comparisons.map((comparison) => (
          <li key={comparison.id}>
            <ComparisonCard comparison={comparison} />
          </li>
        ))}
      </ul>
    </main>
  )
}
