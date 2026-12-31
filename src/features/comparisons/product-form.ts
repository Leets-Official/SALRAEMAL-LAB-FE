import type { ComparisonProduct, ProductFormInput } from './types'

// 쉼표와 '원'을 허용하고, 0 이상의 정수로 변환할 수 없으면 null을 반환함
export function parsePrice(text: string): number | null {
  const match = /^(\d[\d,]*)\s*원?$/.exec(text.trim())
  if (!match?.[1]) return null
  const price = Number(match[1].replaceAll(',', ''))
  return Number.isSafeInteger(price) ? price : null
}

export function isHttpUrl(text: string): boolean {
  return /^https?:\/\//i.test(text) && URL.canParse(text)
}

// 저장된 상품을 폼 입력값으로 변환함
export function toProductFormInput(product: ComparisonProduct | null): ProductFormInput {
  if (!product) return { name: '', price: '', url: '' }
  return {
    name: product.name,
    price: `${product.price.toLocaleString('ko-KR')}원`,
    url: product.url,
  }
}
