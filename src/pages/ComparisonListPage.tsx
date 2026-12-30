import { generatePath, Link } from 'react-router'

// 목록 API 연동 전 임시 식별자
const TEMP_COMPARISON_ID = 'temp-comparison'

export default function ComparisonListPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">내 비교 페이지</h1>
      <nav aria-label="페이지 이동" className="mt-4 flex flex-wrap gap-4">
        <Link className="underline" to="/comparisons/new">
          새 비교 페이지 만들기
        </Link>
        <Link
          className="underline"
          to={generatePath('/comparisons/:comparisonId', { comparisonId: TEMP_COMPARISON_ID })}
        >
          임시 비교 페이지 상세
        </Link>
        <Link
          className="underline"
          to={generatePath('/comparisons/:comparisonId/edit', { comparisonId: TEMP_COMPARISON_ID })}
        >
          임시 비교 페이지 편집
        </Link>
      </nav>
    </main>
  )
}
