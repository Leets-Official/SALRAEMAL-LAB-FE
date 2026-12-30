import { useId } from 'react'
import { Button } from '@/components/ui/Button'
import type { ComparisonProduct } from '../../types'
import { ComparisonProductCard } from './ComparisonProductCard'

export type ComparisonProductSectionProps = {
  products: ComparisonProduct[]
}

export function ComparisonProductSection({ products }: ComparisonProductSectionProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-base font-bold text-gray-900">
          비교 상품 {products.length}개
        </h2>
        <Button
          className="h-9 shrink-0 rounded-md bg-black px-4 text-sm text-white disabled:cursor-not-allowed"
          disabled
        >
          + 상품 추가
        </Button>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <li key={product.id} className="min-w-0">
            <ComparisonProductCard product={product} />
          </li>
        ))}
        <li className="min-w-0">
          <Button
            className="size-full min-h-40 rounded-md border border-gray-200 bg-gray-100 text-sm text-gray-600 disabled:cursor-not-allowed"
            disabled
          >
            + 상품 추가
          </Button>
        </li>
      </ul>
    </section>
  )
}
