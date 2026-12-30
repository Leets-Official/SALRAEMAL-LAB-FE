import { generatePath, Link, useSearchParams } from 'react-router'

export default function ComparisonEditPage() {
  const [searchParams] = useSearchParams()
  const comparisonId = searchParams.get('comparisonId')

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">
        {comparisonId ? '비교 페이지 편집' : '새 비교 페이지 만들기'}
      </h1>
      <nav aria-label="페이지 이동" className="mt-4 flex flex-wrap gap-4">
        <Link className="underline" to="/comparisons">
          비교 목록으로
        </Link>
        {comparisonId && (
          <Link
            className="underline"
            to={generatePath('/comparisons/:comparisonId', { comparisonId })}
          >
            비교 페이지 상세로
          </Link>
        )}
      </nav>
    </main>
  )
}
