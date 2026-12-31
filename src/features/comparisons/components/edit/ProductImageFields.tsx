import { useId, useRef, useState, type ClipboardEvent, type Ref } from 'react'
import { Button } from '@/components/ui/Button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog'
import { cn } from '@/utils/cn'
import { getImageFileError, IMAGE_ACCEPT } from '../../product-image'
import {
  ERROR_CLASS_NAME,
  FOCUS_CLASS_NAME,
  OUTLINE_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
} from './product-form-styles'
import { ProductImage } from './ProductImage'

type ImageChangeHandler = (file: File | undefined) => void

function useImageAttachment(onChange: ImageChangeHandler) {
  const errorId = useId()
  const [error, setError] = useState<string | null>(null)

  return {
    error,
    errorId,
    attach: (file: File) => {
      const nextError = getImageFileError(file)
      setError(nextError)
      if (!nextError) onChange(file)
    },
    remove: () => {
      setError(null)
      onChange(undefined)
    },
  }
}

type ImagePreviewProps = {
  label: string
  placeholder: string
  source: File | string | undefined
  /** 상위 Dialog를 여는 확대 버튼 사용 여부 */
  zoomable?: boolean
  onRemove: () => void
  className: string
}

function ImagePreview({
  label,
  placeholder,
  source,
  zoomable = false,
  onRemove,
  className,
}: ImagePreviewProps) {
  const image = source && <ProductImage source={source} alt={`${label} 미리보기`} />

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-[4px] border bg-[#F0F1F3] text-[11px]',
        className,
      )}
    >
      {image ? (
        <>
          {zoomable ? (
            <DialogTrigger asChild>
              <Button
                aria-label={`${label} 확대 보기`}
                className="absolute inset-0 cursor-zoom-in rounded-[4px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#242424]"
              >
                {image}
              </Button>
            </DialogTrigger>
          ) : (
            image
          )}
          <Button
            aria-label={`${label} 제거`}
            className="absolute top-1 right-1 size-5 rounded-[4px] border border-[#CCCCCC] bg-white text-[12px] text-[#242424] focus-visible:outline-2 focus-visible:outline-[#242424]"
            onClick={onRemove}
          >
            <span aria-hidden="true">×</span>
          </Button>
        </>
      ) : (
        placeholder
      )}
    </div>
  )
}

type ImageFileButtonProps = {
  ref?: Ref<HTMLButtonElement>
  children: string
  className: string
  describedBy: string | undefined
  onSelect: (file: File) => void
}

function ImageFileButton({
  ref,
  children,
  className,
  describedBy,
  onSelect,
}: ImageFileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          // 같은 파일을 다시 선택해도 change 이벤트가 발생하도록 초기화함
          event.currentTarget.value = ''
          if (file) onSelect(file)
        }}
      />
      <Button
        ref={ref}
        aria-describedby={describedBy}
        className={cn(className, FOCUS_CLASS_NAME)}
        onClick={() => inputRef.current?.click()}
      >
        {children}
      </Button>
    </>
  )
}

function ImageError({ id, message }: { id: string; message: string | null }) {
  return (
    message && (
      <p id={id} role="alert" className={ERROR_CLASS_NAME}>
        {message}
      </p>
    )
  )
}

export type ProductMainImageFieldProps = {
  source: File | string | undefined
  onChange: ImageChangeHandler
}

export function ProductMainImageField({ source, onChange }: ProductMainImageFieldProps) {
  const selectRef = useRef<HTMLButtonElement>(null)
  const { error, errorId, attach, remove } = useImageAttachment(onChange)

  return (
    <div className="mt-4 flex items-start gap-[15px]">
      <ImagePreview
        label="상품 이미지"
        placeholder="상품 이미지"
        source={source}
        onRemove={() => {
          remove()
          selectRef.current?.focus()
        }}
        className="h-[115px] w-[139px] border-[#C9C9C9] text-[#777777]"
      />
      <div className="mt-3.5 min-w-0 flex-1">
        <ImageFileButton
          ref={selectRef}
          className={cn(OUTLINE_BUTTON_CLASS_NAME, 'h-[38px] w-full')}
          describedBy={error ? errorId : undefined}
          onSelect={attach}
        >
          이미지 선택 / 등록
        </ImageFileButton>
        <ImageError id={errorId} message={error} />
      </div>
    </div>
  )
}

export type ProductCaptureFieldProps = {
  title: string
  file: File | undefined
  onChange: ImageChangeHandler
}

export function ProductCaptureField({ title, file, onChange }: ProductCaptureFieldProps) {
  const titleId = useId()
  const cardRef = useRef<HTMLDivElement>(null)
  const { error, errorId, attach, remove } = useImageAttachment(onChange)

  const handlePaste = (event: ClipboardEvent) => {
    const image = Array.from(event.clipboardData.files).find(({ type }) =>
      type.startsWith('image/'),
    )
    if (!image) return
    event.preventDefault()
    attach(image)
  }

  return (
    <Dialog>
      {/* 오류 문구로 옆 카드의 높이와 정렬이 바뀌지 않도록 카드 밖에 표시함 */}
      <div className="min-w-0">
        <div
          ref={cardRef}
          role="group"
          tabIndex={0}
          aria-labelledby={titleId}
          aria-describedby={error ? errorId : undefined}
          className="rounded-[4px] border border-[#CCCCCC] bg-[#F8F9FA] p-2.5 outline-[#242424] focus-within:outline-2"
          onPaste={handlePaste}
        >
          <h3 id={titleId} className="mb-2.5 text-[12px] leading-[14px] font-bold">
            {title}
          </h3>
          <ImagePreview
            label={title}
            placeholder="캡처 미리보기"
            source={file}
            zoomable
            onRemove={() => {
              remove()
              cardRef.current?.focus()
            }}
            className="h-[120px] border-[#CCCCCC] text-[#888888]"
          />
          <ImageFileButton
            className={cn(PRIMARY_BUTTON_CLASS_NAME, 'mt-1.5 h-[30px] w-full')}
            describedBy={error ? errorId : undefined}
            onSelect={attach}
          >
            캡처 붙여넣기
          </ImageFileButton>
        </div>
        <ImageError id={errorId} message={error} />
      </div>
      {/* 확대 모달의 붙여넣기 이벤트가 카드로 전파되지 않도록 카드 밖에 배치함 */}
      {file && (
        <DialogContent
          aria-describedby={undefined}
          className="w-max min-w-60 rounded-[5px] border border-[#C9C9C9] bg-white p-3.5 text-[#242424]"
          overlayClassName="bg-black/40"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <DialogTitle className="text-[14px] leading-5 font-bold">{title}</DialogTitle>
            <DialogClose asChild>
              <Button
                className={cn(
                  OUTLINE_BUTTON_CLASS_NAME,
                  FOCUS_CLASS_NAME,
                  'h-[30px] w-14 shrink-0',
                )}
              >
                닫기
              </Button>
            </DialogClose>
          </div>
          <ProductImage
            source={file}
            alt={`${title} 원본`}
            className="static mx-auto size-auto max-h-[calc(100dvh-7rem)] max-w-[calc(100vw-4rem)]"
          />
        </DialogContent>
      )}
    </Dialog>
  )
}
