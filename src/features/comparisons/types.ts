export type ComparisonStatus = 'draft' | 'published'

export type ComparisonListItem = {
  id: string
  title: string
  status: ComparisonStatus
  thumbnailUrl: string | null
}

export type PurchaseConditions = {
  title: string
  budget: number | null
  purpose: string
  preferredStyle: string
}

export type ComparisonProduct = {
  id: string
  name: string
  price: number
  url: string
  imageUrl?: string
}

export type ProductFormValues = Pick<ComparisonProduct, 'name' | 'price' | 'url'>

// 검증 및 변환 전의 입력 문자열
export type ProductFormInput = Record<keyof ProductFormValues, string>
