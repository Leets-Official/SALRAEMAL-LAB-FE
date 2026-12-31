import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog'

export type DeleteComparisonDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isDeleting?: boolean
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteComparisonDialog({
  open,
  onOpenChange,
  onConfirm,
  isDeleting = false,
  onCloseAutoFocus,
}: DeleteComparisonDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  // 삭제 버튼이 비활성화되며 포커스가 모달 밖으로 빠지는 것을 방지함
  useEffect(() => {
    if (isDeleting) cancelRef.current?.focus()
  }, [isDeleting])

  // 취소, ESC, 외부 클릭이 모두 거치는 지점에서 삭제 중 닫기를 차단함
  const handleOpenChange = (nextOpen: boolean) => {
    if (!isDeleting) onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* 낮은 화면에서 최소 높이가 최대 높이를 넘지 않도록 제한함 */}
      <DialogContent
        className="flex min-h-[min(290px,calc(100dvh-2rem))] w-[495px] flex-col rounded-lg border border-gray-200 bg-white px-6 pt-5 pb-[26px]"
        overlayClassName="bg-black/40"
        onCloseAutoFocus={onCloseAutoFocus}
        onFocus={(event) => {
          // 비활성화된 삭제 버튼을 다시 누르면 모달 자체로 옮겨지는 포커스를 취소 버튼으로 되돌림
          if (isDeleting && event.target === event.currentTarget) cancelRef.current?.focus()
        }}
      >
        <DialogTitle className="border-b border-gray-200 pb-4 text-2xl font-bold text-gray-900">
          페이지 삭제 확인
        </DialogTitle>
        <DialogDescription className="mt-4 text-base leading-[22px] break-keep whitespace-pre-line text-gray-700">
          {'이 비교 페이지를 삭제할까요?\n공유 링크도 함께 접근할 수 없게 됩니다.'}
        </DialogDescription>
        <div className="mt-auto grid shrink-0 grid-cols-2 gap-6 pt-8">
          <DialogClose asChild>
            <Button
              ref={cancelRef}
              aria-disabled={isDeleting || undefined}
              className="h-12 rounded-md border border-gray-300 bg-white text-base text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
            >
              취소
            </Button>
          </DialogClose>
          <Button
            className="h-12 rounded-md bg-[#24262D] text-base text-white hover:bg-[#3A3D46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 disabled:cursor-not-allowed"
            loading={isDeleting}
            onClick={onConfirm}
          >
            삭제
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
