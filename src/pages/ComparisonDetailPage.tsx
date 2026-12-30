import { createSearchParams, Link, useParams } from 'react-router'

export default function ComparisonDetailPage() {
  const { comparisonId } = useParams<'comparisonId'>()

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">비교 페이지 상세</h1>
      <nav aria-label="페이지 이동" className="mt-4 flex flex-wrap gap-4">
        <Link className="underline" to="/comparisons">
          비교 목록으로
        </Link>
        {comparisonId && (
          <Link
            className="underline"
            to={{
              pathname: '/comparisons/edit',
              search: createSearchParams({ comparisonId }).toString(),
            }}
          >
            비교 페이지 편집
          </Link>
        )}
        <Link className="underline" to="products">
          상품 상세 비교
        </Link>
      </nav>
    </main>
  )
}
