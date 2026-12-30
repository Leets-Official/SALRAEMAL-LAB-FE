export type ComparisonStatus = 'draft' | 'published'

export type ComparisonListItem = {
  id: string
  title: string
  status: ComparisonStatus
  thumbnailUrl: string | null
}
