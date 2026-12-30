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
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteComparisonDialog({
  open,
  onOpenChange,
  onConfirm,
  onCloseAutoFocus,
}: DeleteComparisonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* 낮은 화면에서 최소 높이가 최대 높이를 넘지 않도록 제한함 */}
      <DialogContent
        className="flex min-h-[min(290px,calc(100dvh-2rem))] w-[495px] flex-col rounded-lg border border-gray-200 bg-white px-6 pt-5 pb-[26px]"
        overlayClassName="bg-black/40"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogTitle className="border-b border-gray-200 pb-4 text-2xl font-bold text-gray-900">
          페이지 삭제 확인
        </DialogTitle>
        <DialogDescription className="mt-4 text-base leading-[22px] break-keep whitespace-pre-line text-gray-700">
          {'이 비교 페이지를 삭제할까요?\n공유 링크도 함께 접근할 수 없게 됩니다.'}
        </DialogDescription>
        <div className="mt-auto grid shrink-0 grid-cols-2 gap-6 pt-8">
          <DialogClose asChild>
            <Button className="h-12 rounded-md border border-gray-300 bg-white text-base text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900">
              취소
            </Button>
          </DialogClose>
          <Button
            className="h-12 rounded-md bg-[#24262D] text-base text-white hover:bg-[#3A3D46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            onClick={onConfirm}
          >
            삭제
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
