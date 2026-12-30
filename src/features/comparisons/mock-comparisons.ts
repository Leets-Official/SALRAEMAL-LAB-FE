import type { ComparisonListItem } from './types'

// 목록 API 연동 전 임시 데이터
export const mockComparisons: ComparisonListItem[] = [
  { id: '1', title: '새 운동화 비교', status: 'draft', thumbnailUrl: null },
  { id: '2', title: '겨울 아우터 비교', status: 'published', thumbnailUrl: null },
  { id: '3', title: '출근 가방 비교', status: 'published', thumbnailUrl: null },
]
