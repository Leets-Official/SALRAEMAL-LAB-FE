import { Link } from 'react-router'
import { mockComparisons } from '@/features/comparisons/mock-comparisons'
import type { ComparisonStatus } from '@/features/comparisons/types'

const STATUS_LABEL: Record<ComparisonStatus, string> = {
  draft: '초안',
  published: '발행',
}

export default function ComparisonListPage() {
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
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mockComparisons.map(({ id, title, status }) => (
          <li key={id} className="min-w-0 rounded-lg border border-gray-200 bg-white p-4">
            <h2 className="font-semibold break-words text-gray-900">{title}</h2>
            <p className="mt-1 text-xs text-gray-500">{STATUS_LABEL[status]}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
