import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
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
import { productFormSchema } from '../../schema'
import type { ComparisonProduct, ProductFormInput, ProductFormValues } from '../../types'

const CAPTURE_TITLES = ['상품 상세정보 캡처', '리뷰 캡처']
const UNAVAILABLE_MESSAGE = '아직 지원하지 않는 기능입니다.'

const LABEL_CLASS_NAME = 'mb-[5px] block text-[12px] leading-4 font-bold'
const INPUT_CLASS_NAME =
  'h-9 w-full min-w-0 rounded-[4px] border border-[#CCCCCC] bg-white px-3 text-[13px] placeholder:text-center placeholder:text-[#888888] focus-visible:outline-2 focus-visible:outline-[#242424] aria-invalid:border-red-700'
const ERROR_CLASS_NAME = 'mt-1 text-[11px] leading-4 text-red-700'
const BUTTON_CLASS_NAME = 'rounded-[4px] text-[12px] disabled:cursor-not-allowed'
const FOCUS_CLASS_NAME =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#242424]'
const PRIMARY_BUTTON_CLASS_NAME = cn(BUTTON_CLASS_NAME, 'bg-[#24272D] text-white')
const OUTLINE_BUTTON_CLASS_NAME = cn(BUTTON_CLASS_NAME, 'border border-[#CCCCCC] bg-white')

export type ProductFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** 수정 대상 상품으로, null이면 추가 모드임 */
  product: ComparisonProduct | null
  /** 검증을 통과한 값만 전달되며, 모달은 호출한 쪽에서 닫음 */
  onSubmit: (values: ProductFormValues) => void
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
  const captureId = useId()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toProductFormInput(product),
  })

  return (
    <form noValidate onSubmit={handleSubmit((values) => onSubmit(values))}>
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
      <div className="mt-4 flex items-start gap-[15px]">
        <div className="flex h-[115px] w-[139px] shrink-0 items-center justify-center rounded-[4px] border border-[#C9C9C9] bg-[#F0F1F3] text-[11px] text-[#777777]">
          상품 이미지
        </div>
        <Button
          className={cn(OUTLINE_BUTTON_CLASS_NAME, 'mt-3.5 h-[38px] min-w-0 flex-1')}
          title={UNAVAILABLE_MESSAGE}
          disabled
        >
          이미지 선택 / 등록
        </Button>
      </div>
      <p className="mt-4 mb-2.5 text-[12px] leading-4 font-bold break-keep">
        상품 상세정보 및 리뷰는 캡처 후 Ctrl+V로 붙여넣어 주세요.
      </p>
      <div className="grid grid-cols-1 gap-x-[18px] gap-y-3 sm:grid-cols-2">
        {CAPTURE_TITLES.map((title, index) => (
          <div
            key={title}
            role="group"
            aria-labelledby={`${captureId}-${index}`}
            className="flex min-w-0 flex-col rounded-[4px] border border-[#CCCCCC] bg-[#F8F9FA] p-2.5"
          >
            <h3
              id={`${captureId}-${index}`}
              className="mb-2.5 text-[12px] leading-[14px] font-bold"
            >
              {title}
            </h3>
            {/* 제목 줄 수가 달라도 두 카드의 미리보기와 버튼을 하단 기준으로 정렬함 */}
            <div className="mt-auto flex h-[53px] shrink-0 items-center justify-center rounded-[4px] border border-[#CCCCCC] bg-[#F0F1F3] text-[11px] text-[#888888]">
              캡처 미리보기
            </div>
            <Button
              className={cn(PRIMARY_BUTTON_CLASS_NAME, 'mt-1.5 h-[30px] w-full shrink-0')}
              title={UNAVAILABLE_MESSAGE}
              disabled
            >
              캡처 붙여넣기
            </Button>
          </div>
        ))}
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
