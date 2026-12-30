import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'

export type ComparisonEditHeaderProps = {
  title: string
}

export function ComparisonEditHeader({ title }: ComparisonEditHeaderProps) {
  return (
    <div>
      <Link
        className="inline-flex min-h-9 items-center gap-1 rounded-sm text-sm text-gray-600 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-gray-900"
        to="/comparisons"
      >
        <span aria-hidden="true">←</span>내 비교 페이지
      </Link>
      <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="min-w-0 text-[22px] font-bold break-words text-gray-900 md:text-2xl">
          {title}
        </h1>
        <div className="flex shrink-0 items-center justify-between gap-3">
          {/* 자동 저장 기능 연결 전 임시 문구 */}
          <span className="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-xs text-gray-600">
            저장 상태
          </span>
          <Button
            className="h-10 rounded-md bg-black px-5 text-sm text-white disabled:cursor-not-allowed"
            disabled
          >
            발행하기
          </Button>
        </div>
      </div>
    </div>
  )
}
