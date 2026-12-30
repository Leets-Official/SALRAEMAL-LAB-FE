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
}
