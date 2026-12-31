import { useCallback } from 'react'
import { cn } from '@/utils/cn'

export type ProductImageProps = {
  /** 로컬 파일 또는 서버 이미지 URL */
  source: File | string
  alt: string
  className?: string
}

export function ProductImage({ source, alt, className }: ProductImageProps) {
  // Object URL은 이 img만 소유하며, 파일 교체와 언마운트 시 해제함
  const attachFile = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image || typeof source === 'string') return
      const objectUrl = URL.createObjectURL(source)
      image.src = objectUrl
      return () => URL.revokeObjectURL(objectUrl)
    },
    [source],
  )

  return (
    <img
      ref={attachFile}
      src={typeof source === 'string' ? source : undefined}
      alt={alt}
      className={cn('absolute inset-0 size-full object-contain object-center', className)}
    />
  )
}
