import type { ComparisonListItem, ComparisonProduct, PurchaseConditions } from './types'

// 목록 API 연동 전 임시 데이터
export const mockComparisons: ComparisonListItem[] = [
  { id: '1', title: '새 운동화 비교', status: 'draft', thumbnailUrl: null },
  { id: '2', title: '겨울 아우터 비교', status: 'published', thumbnailUrl: null },
  { id: '3', title: '출근 가방 비교', status: 'published', thumbnailUrl: null },
]

// 편집 API 연동 전 임시 상세 데이터로, 제목은 중복을 피하기 위해 mockComparisons에서 조회함
// 상세 데이터가 없는 비교 페이지는 DEFAULT_PURCHASE_CONDITIONS를 사용함
export const mockPurchaseConditions: Partial<Record<string, Omit<PurchaseConditions, 'title'>>> = {
  '1': {
    budget: 120000,
    purpose: '러닝 / 출퇴근',
    preferredStyle: '스포티 · 심플',
  },
  '2': {
    budget: 150000,
    purpose: '일상 / 통학',
    preferredStyle: '미니멀 · 캐주얼',
  },
}

export const mockComparisonProducts: ComparisonProduct[] = [
  { id: 'a', name: '상품 A', price: 89000, url: '' },
  { id: 'b', name: '상품 B', price: 119000, url: '' },
]
