import { useState } from 'react'
import { createSearchParams, generatePath, Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { STATUS_LABEL } from '../../constants'
import type { ComparisonListItem } from '../../types'

export type ComparisonCardProps = {
  comparison: ComparisonListItem
  onDelete: (trigger: HTMLButtonElement) => void
}

export function ComparisonCard({ comparison, onDelete }: ComparisonCardProps) {
  const { id, title, status, thumbnailUrl } = comparison
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const isDraft = status === 'draft'
  const actionLabel = isDraft ? '편집' : '상세 보기'

  return (
    <article className="flex h-full gap-3 rounded-lg border border-gray-200 bg-white p-3 text-gray-900 md:flex-col md:p-4">
      <div className="relative w-24 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100 md:aspect-video md:w-full">
        {thumbnailUrl && thumbnailUrl !== failedUrl ? (
          <img
            alt={`${title} 대표 상품 이미지`}
            className="absolute inset-0 size-full object-cover"
            onError={() => setFailedUrl(thumbnailUrl)}
            src={thumbnailUrl}
          />
        ) : (
          <p className="absolute inset-0 flex items-center justify-center p-2 text-center text-xs break-keep text-gray-600">
            대표 상품 이미지
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <span
          className={cn(
            'inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium',
            isDraft
              ? 'border-gray-200 bg-gray-100 text-gray-600'
              : 'border-gray-300 bg-gray-50 text-gray-700',
          )}
        >
          {STATUS_LABEL[status]}
        </span>
        <h2 className="line-clamp-2 w-full text-sm font-semibold break-words md:text-base">
          {title}
        </h2>
        <div className="mt-auto flex w-full gap-2 pt-1">
          <Link
            aria-label={`${title} ${actionLabel}`}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-gray-900 text-sm whitespace-nowrap text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            to={
              isDraft
                ? {
                    pathname: '/comparisons/edit',
                    search: createSearchParams({ comparisonId: id }).toString(),
                  }
                : generatePath('/comparisons/:comparisonId', { comparisonId: id })
            }
          >
            {actionLabel}
          </Link>
          <Button
            aria-label={`${title} 삭제`}
            className="h-10 shrink-0 rounded-md border border-gray-300 bg-white px-4 text-sm whitespace-nowrap text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            onClick={(event) => onDelete(event.currentTarget)}
          >
            삭제
          </Button>
        </div>
      </div>
    </article>
  )
}
