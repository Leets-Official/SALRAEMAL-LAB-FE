import { useFormState } from 'react-hook-form'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import type { PurchaseConditions } from '../../types'
import { AutoSaveStatus } from './AutoSaveStatus'

export type ComparisonEditHeaderProps = {
  title: string
  onPublish?: () => void
}

export function ComparisonEditHeader({ title, onPublish }: ComparisonEditHeaderProps) {
  const { isDirty } = useFormState<PurchaseConditions>()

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
        <div className="flex shrink-0 items-center justify-between gap-2">
          <AutoSaveStatus isDirty={isDirty} />
          {/* 발행 API 연동 전까지 onPublish가 전달되지 않아 비활성화됨 */}
          <Button
            className="h-9 w-24 rounded-md bg-black text-[13px] font-medium text-white hover:bg-[#3A3D46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 disabled:cursor-not-allowed disabled:bg-black"
            disabled={!onPublish}
            onClick={onPublish}
          >
            발행하기
          </Button>
        </div>
      </div>
    </div>
  )
}
