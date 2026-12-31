import { cn } from '@/utils/cn'

const BUTTON_CLASS_NAME = 'rounded-[4px] text-[12px] disabled:cursor-not-allowed'

export const ERROR_CLASS_NAME = 'mt-1 text-[11px] leading-4 text-red-700'
export const FOCUS_CLASS_NAME =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#242424]'
export const PRIMARY_BUTTON_CLASS_NAME = cn(BUTTON_CLASS_NAME, 'bg-[#24272D] text-white')
export const OUTLINE_BUTTON_CLASS_NAME = cn(BUTTON_CLASS_NAME, 'border border-[#CCCCCC] bg-white')
