import { Link, useSearchParams } from 'react-router'
import { ComparisonEditHeader } from '@/features/comparisons/components/edit/ComparisonEditHeader'
import { ComparisonProductSection } from '@/features/comparisons/components/edit/ComparisonProductSection'
import { PurchaseConditionsForm } from '@/features/comparisons/components/edit/PurchaseConditionsForm'
import { PurchaseConditionsProvider } from '@/features/comparisons/components/edit/PurchaseConditionsProvider'
import { DEFAULT_PURCHASE_CONDITIONS } from '@/features/comparisons/constants'
import {
  mockComparisonProducts,
  mockComparisons,
  mockPurchaseConditions,
} from '@/features/comparisons/mock-comparisons'
import NotFoundPage from '../NotFoundPage'

export default function ComparisonEditPage() {
  const [searchParams] = useSearchParams()
  const comparisonId = searchParams.get('comparisonId')
  const comparison = mockComparisons.find(({ id }) => id === comparisonId)

  if (comparisonId && !comparison) return <NotFoundPage />

  const defaultValues = comparison
    ? {
        ...DEFAULT_PURCHASE_CONDITIONS,
        ...mockPurchaseConditions[comparison.id],
        title: comparison.title,
      }
    : DEFAULT_PURCHASE_CONDITIONS

  return (
    <div className="min-h-dvh bg-white">
      {/* 공통 Header 도입 전까지 LoginPage와 동일한 스타일로 직접 구성함 */}
      <header className="flex min-h-14.5 items-center justify-between gap-4 border-b border-[#b7c0cb] px-5 py-3 text-[#20252d] lg:px-6">
        <span className="text-xl font-bold">살래말랩</span>
        <Link
          className="rounded text-xs text-[#56606d] focus-visible:outline-2 focus-visible:outline-offset-4"
          to="/comparisons"
        >
          내 비교 페이지
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-5 pb-12 sm:px-8">
        {/* defaultValues는 최초 렌더링에만 적용되므로 비교 페이지가 바뀌면 폼을 재마운트함 */}
        <PurchaseConditionsProvider key={comparison?.id ?? 'new'} defaultValues={defaultValues}>
          <ComparisonEditHeader title={comparison ? '비교 페이지 편집' : '새 비교 페이지 만들기'} />
          <PurchaseConditionsForm />
        </PurchaseConditionsProvider>
        <ComparisonProductSection
          key={`products-${comparison?.id ?? 'new'}`}
          initialProducts={mockComparisonProducts}
        />
      </main>
    </div>
  )
}
