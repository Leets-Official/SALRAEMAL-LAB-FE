import { cn } from '@/utils/cn'

export type AutoSaveStatusProps = {
  isDirty: boolean
}

export function AutoSaveStatus({ isDirty }: AutoSaveStatusProps) {
  return (
    <span
      role="status"
      className={cn(
        'inline-flex h-6 min-w-[110px] items-center justify-center rounded-full border px-3 text-xs whitespace-nowrap',
        isDirty
          ? 'border-amber-200 bg-amber-50 text-amber-900'
          : 'border-gray-300 bg-gray-100 text-gray-600',
      )}
    >
      {isDirty ? '저장되지 않은 변경 사항' : '변경 사항 없음'}
    </span>
  )
}
