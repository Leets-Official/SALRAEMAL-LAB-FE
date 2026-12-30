import { Button } from '@/components/ui/Button'
import type { ComparisonProduct } from '../../types'

const ACTIONS = ['수정', '삭제']

export type ComparisonProductCardProps = {
  product: ComparisonProduct
}

export function ComparisonProductCard({ product }: ComparisonProductCardProps) {
  const { name, price } = product

  return (
    <article className="flex h-full flex-col rounded-md border border-gray-200 bg-white p-3 text-gray-900">
      <div className="flex aspect-video items-center justify-center rounded bg-gray-100 text-xs text-gray-600">
        상품 이미지
      </div>
      <h3 className="mt-3 text-sm font-bold break-words">{name}</h3>
      <p className="mt-1 mb-3 text-sm text-gray-700">{price.toLocaleString('ko-KR')}원</p>
      <div className="mt-auto grid grid-cols-2 gap-2">
        {ACTIONS.map((action) => (
          <Button
            key={action}
            aria-label={`${name} ${action}`}
            className="h-9 rounded border border-gray-300 bg-white text-xs text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled
          >
            {action}
          </Button>
        ))}
      </div>
    </article>
  )
}
