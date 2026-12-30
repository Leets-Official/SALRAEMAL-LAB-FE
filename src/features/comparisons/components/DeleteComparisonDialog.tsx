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
  comparisonTitle: string
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteComparisonDialog({
  open,
  comparisonTitle,
  onOpenChange,
  onConfirm,
  onCloseAutoFocus,
}: DeleteComparisonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-md rounded-lg bg-white p-6 shadow-xl"
        overlayClassName="bg-black/40"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogTitle className="text-lg font-semibold text-gray-900">
          비교 페이지를 삭제할까요?
        </DialogTitle>
        <DialogDescription className="mt-4 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
          삭제할 비교 페이지: <span className="font-medium text-gray-900">{comparisonTitle}</span>
        </DialogDescription>
        <DialogDescription className="mt-3 text-sm text-gray-600">
          삭제한 비교 페이지는 복구할 수 없습니다.
        </DialogDescription>
        <div className="mt-6 flex gap-2 sm:justify-end">
          <DialogClose asChild>
            <Button className="h-10 flex-1 rounded-md border border-gray-300 bg-white px-4 text-sm text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 sm:flex-none">
              취소
            </Button>
          </DialogClose>
          <Button
            className="h-10 flex-1 rounded-md bg-red-600 px-4 text-sm text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 sm:flex-none"
            onClick={onConfirm}
          >
            삭제
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
