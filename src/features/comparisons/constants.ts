import type { ComparisonStatus, PurchaseConditions } from './types'

export const STATUS_LABEL: Record<ComparisonStatus, string> = {
  draft: '초안',
  published: '발행',
}

export const PURCHASE_CONDITION_FIELDS: {
  name: keyof PurchaseConditions
  label: string
}[] = [
  { name: 'title', label: '비교 제목' },
  { name: 'budget', label: '예산' },
  { name: 'purpose', label: '구매 목적' },
  { name: 'preferredStyle', label: '선호 스타일' },
]

export const DEFAULT_PURCHASE_CONDITIONS: PurchaseConditions = {
  title: '',
  budget: null,
  purpose: '',
  preferredStyle: '',
}
