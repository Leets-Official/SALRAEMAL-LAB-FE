import type { ComparisonListItem, ComparisonProduct, PurchaseConditions } from './types'

// 목록 API 연동 전 임시 데이터
export const mockComparisons: ComparisonListItem[] = [
  { id: '1', title: '새 운동화 비교', status: 'draft', thumbnailUrl: null },
  { id: '2', title: '겨울 아우터 비교', status: 'published', thumbnailUrl: null },
  { id: '3', title: '출근 가방 비교', status: 'published', thumbnailUrl: null },
]

// 편집 API 연동 전 임시 데이터로, comparisonId와 무관하게 동일한 값을 표시함
export const mockPurchaseConditions: PurchaseConditions = {
  title: '겨울 아우터 비교',
  budget: '150,000원',
  purpose: '일상 / 통학',
  preferredStyle: '미니멀 · 캐주얼',
}

export const mockComparisonProducts: ComparisonProduct[] = [
  { id: 'a', name: '상품 A', price: 89000 },
  { id: 'b', name: '상품 B', price: 119000 },
]
