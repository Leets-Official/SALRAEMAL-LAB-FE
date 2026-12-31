import { Button } from '@/components/ui/Button'
import type { ComparisonProduct } from '../../types'
import { ProductImage } from './ProductImage'

const ACTION_CLASS_NAME =
  'h-9 rounded border border-gray-300 bg-white text-xs text-gray-700 focus-visible:outline-2 focus-visible:outline-gray-900 disabled:cursor-not-allowed disabled:opacity-60'

export type ComparisonProductCardProps = {
  product: ComparisonProduct
  onEdit: (trigger: HTMLButtonElement) => void
}

export function ComparisonProductCard({ product, onEdit }: ComparisonProductCardProps) {
  const { name, price, url, imageUrl, imageFile } = product
  const imageSource = imageFile ?? imageUrl

  return (
    <article className="flex h-full flex-col rounded-md border border-gray-200 bg-white p-3 text-gray-900">
      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded bg-gray-100 text-xs text-gray-600">
        {imageSource ? (
          <ProductImage source={imageSource} alt={`${name} 상품 이미지`} />
        ) : (
          '상품 이미지'
        )}
      </div>
      <h3 className="mt-3 text-sm font-bold break-words">{name}</h3>
      <p className="mt-1 mb-3 text-sm text-gray-700">{price.toLocaleString('ko-KR')}원</p>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${name} 상품 링크 (새 창)`}
          className="mb-3 self-start rounded-sm text-xs text-gray-600 underline focus-visible:outline-2 focus-visible:outline-gray-900"
        >
          상품 링크
        </a>
      )}
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button
          aria-label={`${name} 수정`}
          aria-haspopup="dialog"
          className={ACTION_CLASS_NAME}
          onClick={(event) => onEdit(event.currentTarget)}
        >
          수정
        </Button>
        <Button aria-label={`${name} 삭제`} className={ACTION_CLASS_NAME} disabled>
          삭제
        </Button>
      </div>
    </article>
  )
}
