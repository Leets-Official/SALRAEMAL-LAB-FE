import { Button } from '@/components/ui/Button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog'

export type DeleteProductDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  productName: string
  onConfirm: () => void
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteProductDialog({
  open,
  onOpenChange,
  productName,
  onConfirm,
  onCloseAutoFocus,
}: DeleteProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[495px] rounded-lg border border-gray-200 bg-white px-6 pt-5 pb-[26px]"
        overlayClassName="bg-black/40"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogTitle className="border-b border-gray-200 pb-4 text-2xl font-bold break-keep text-gray-900">
          상품을 삭제하시겠습니까?
        </DialogTitle>
        <DialogDescription className="mt-4 text-base leading-[22px] break-keep whitespace-pre-line text-gray-700">
          {`'${productName}'을(를) 비교 목록에서 삭제하시겠습니까?\n삭제한 상품은 현재 비교 목록에서 제거됩니다.`}
        </DialogDescription>
        <div className="mt-8 grid grid-cols-2 gap-6">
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
