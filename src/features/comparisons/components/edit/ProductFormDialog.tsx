import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { cn } from '@/utils/cn'
import { toProductFormInput } from '../../product-form'
import { toProductImages } from '../../product-image'
import { productFormSchema } from '../../schema'
import type {
  ComparisonProduct,
  ProductFormInput,
  ProductFormValues,
  ProductImages,
  ProductSubmission,
} from '../../types'
import {
  ERROR_CLASS_NAME,
  FOCUS_CLASS_NAME,
  OUTLINE_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
} from './product-form-styles'
import { ProductCaptureField, ProductMainImageField } from './ProductImageFields'

const UNAVAILABLE_MESSAGE = '아직 지원하지 않는 기능입니다.'

const LABEL_CLASS_NAME = 'mb-[5px] block text-[12px] leading-4 font-bold'
const INPUT_CLASS_NAME =
  'h-9 w-full min-w-0 rounded-[4px] border border-[#CCCCCC] bg-white px-3 text-[13px] placeholder:text-center placeholder:text-[#888888] focus-visible:outline-2 focus-visible:outline-[#242424] aria-invalid:border-red-700'

export type ProductFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** 수정 대상 상품으로, null이면 추가 모드임 */
  product: ComparisonProduct | null
  /** 검증을 통과한 값만 전달되며, 모달은 호출한 쪽에서 닫음 */
  onSubmit: (values: ProductSubmission) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  onSubmit,
  onCloseAutoFocus,
}: ProductFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[548px] max-w-[calc(100vw-24px)] rounded-[5px] border border-[#C9C9C9] bg-white p-3.5 text-[#242424] sm:max-w-[calc(100vw-32px)] sm:px-[18px]"
        overlayClassName="bg-black/40"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogTitle className="border-b border-[#D0D0D0] pb-3 text-[18px] leading-6 font-bold">
          상품 등록 · 수정
        </DialogTitle>
        <DialogDescription className="sr-only">
          {product ? `${product.name} 정보를 수정합니다.` : '비교할 새 상품을 등록합니다.'}
        </DialogDescription>
        {/* 모달을 열 때마다 새로 마운트되어 입력값과 오류가 초기화됨 */}
        <ProductForm key={product?.id ?? 'new'} product={product} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  )
}

type ProductFormProps = Pick<ProductFormDialogProps, 'product' | 'onSubmit'>

function ProductForm({ product, onSubmit }: ProductFormProps) {
  // 제출 전까지 상품에 반영하지 않는 임시 이미지 상태
  const [images, setImages] = useState(() => toProductImages(product))
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toProductFormInput(product),
  })

  const updateImages = (changes: Partial<ProductImages>) =>
    setImages((current) => ({ ...current, ...changes }))

  return (
    <form noValidate onSubmit={handleSubmit((values) => onSubmit({ ...values, ...images }))}>
      <p className="mt-3.5 mb-[22px] text-[12px] leading-4 text-[#333333]">
        상품 URL로 기본 정보를 가져오세요.
      </p>
      <Field
        label="상품 URL"
        labelClassName={LABEL_CLASS_NAME}
        error={errors.url?.message}
        errorClassName={ERROR_CLASS_NAME}
      >
        {(controlProps) => (
          <div className="flex flex-wrap gap-x-[11px] gap-y-2">
            <Input
              {...register('url')}
              {...controlProps}
              type="url"
              placeholder="https://쇼핑몰/상품"
              className={cn(INPUT_CLASS_NAME, 'w-auto flex-1 basis-40')}
            />
            <Button
              className={cn(PRIMARY_BUTTON_CLASS_NAME, 'h-9 w-[117px] shrink-0')}
              title={UNAVAILABLE_MESSAGE}
              disabled
            >
              불러오기
            </Button>
          </div>
        )}
      </Field>
      <div className="mt-4 grid grid-cols-1 gap-x-[18px] gap-y-3 sm:grid-cols-2">
        <Field
          label="상품명"
          className="min-w-0"
          labelClassName={LABEL_CLASS_NAME}
          error={errors.name?.message}
          errorClassName={ERROR_CLASS_NAME}
        >
          {(controlProps) => (
            <Input
              {...register('name')}
              {...controlProps}
              placeholder="상품명 / 직접 수정"
              className={INPUT_CLASS_NAME}
            />
          )}
        </Field>
        <Field
          label="가격"
          className="min-w-0"
          labelClassName={LABEL_CLASS_NAME}
          error={errors.price?.message}
          errorClassName={ERROR_CLASS_NAME}
        >
          {(controlProps) => (
            <Input
              {...register('price')}
              {...controlProps}
              inputMode="numeric"
              placeholder="89,000원"
              className={INPUT_CLASS_NAME}
            />
          )}
        </Field>
      </div>
      <ProductMainImageField
        source={images.imageFile ?? images.imageUrl}
        onChange={(imageFile) => updateImages({ imageFile, imageUrl: undefined })}
      />
      <p className="mt-4 mb-2.5 text-[12px] leading-4 font-bold break-keep">
        상품 상세정보 및 리뷰는 캡처 후 Ctrl+V로 붙여넣어 주세요.
      </p>
      <div className="grid grid-cols-1 gap-x-[18px] gap-y-3 sm:grid-cols-2">
        <ProductCaptureField
          title="상품 상세정보 캡처"
          file={images.detailCapture}
          onChange={(detailCapture) => updateImages({ detailCapture })}
        />
        <ProductCaptureField
          title="리뷰 캡처"
          file={images.reviewCapture}
          onChange={(reviewCapture) => updateImages({ reviewCapture })}
        />
      </div>
      <p className="mt-2 text-[10px] leading-[14px] break-keep text-[#777777]">
        파일 선택으로도 첨부 가능 · 개인정보가 보이는 부분은 가려 주세요.
      </p>
      <div className="mt-[18px] grid grid-cols-2 gap-[18px]">
        <DialogClose asChild>
          <Button className={cn(OUTLINE_BUTTON_CLASS_NAME, 'h-[37px]', FOCUS_CLASS_NAME)}>
            취소
          </Button>
        </DialogClose>
        <Button
          type="submit"
          className={cn(PRIMARY_BUTTON_CLASS_NAME, 'h-[37px]', FOCUS_CLASS_NAME)}
        >
          등록 / 수정 완료
        </Button>
      </div>
    </form>
  )
}
