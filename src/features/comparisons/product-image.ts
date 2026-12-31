import type { ComparisonProduct, ProductImages } from './types'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export const IMAGE_ACCEPT = IMAGE_TYPES.join(',')

export function getImageFileError(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return 'JPG, PNG, WebP 이미지만 첨부할 수 있습니다.'
  if (file.size > MAX_IMAGE_SIZE) return '이미지 크기는 5MB 이하여야 합니다.'
  return null
}

export function toProductImages(product: ComparisonProduct | null): ProductImages {
  return {
    imageUrl: product?.imageUrl,
    imageFile: product?.imageFile,
    detailCapture: product?.detailCapture,
    reviewCapture: product?.reviewCapture,
  }
}
