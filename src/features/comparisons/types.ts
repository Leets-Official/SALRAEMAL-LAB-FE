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
  /** 서버에 저장된 대표 이미지 URL */
  imageUrl?: string
  /** 업로드 전 로컬 대표 이미지로, imageUrl보다 우선 표시함 */
  imageFile?: File
  detailCapture?: File
  reviewCapture?: File
}

export type ProductImages = Pick<
  ComparisonProduct,
  'imageUrl' | 'imageFile' | 'detailCapture' | 'reviewCapture'
>

export type ProductFormValues = Pick<ComparisonProduct, 'name' | 'price' | 'url'>

export type ProductSubmission = ProductFormValues & ProductImages

// 검증 및 변환 전의 입력 문자열
export type ProductFormInput = Record<keyof ProductFormValues, string>
