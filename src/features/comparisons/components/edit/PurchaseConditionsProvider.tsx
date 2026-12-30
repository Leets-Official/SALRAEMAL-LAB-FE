import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { purchaseConditionsSchema } from '../../schema'
import type { PurchaseConditions } from '../../types'

export type PurchaseConditionsProviderProps = {
  defaultValues: PurchaseConditions
  children: ReactNode
}

// 입력 폼과 폼 바깥의 편집 헤더가 하나의 폼 상태를 공유하도록 함
export function PurchaseConditionsProvider({
  defaultValues,
  children,
}: PurchaseConditionsProviderProps) {
  const form = useForm<PurchaseConditions>({
    resolver: zodResolver(purchaseConditionsSchema),
    defaultValues,
    // 첫 입력 중에는 오류를 숨기고, 포커스를 벗어난 뒤부터 입력마다 다시 검증함
    mode: 'onTouched',
  })

  return <FormProvider {...form}>{children}</FormProvider>
}
