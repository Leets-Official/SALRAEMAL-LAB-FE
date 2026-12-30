import { z } from 'zod'
import type { PurchaseConditions } from './types'

// 필수 여부, 길이, 금액 범위는 정책 확정 전이므로 타입과 숫자 형식만 검증함
export const purchaseConditionsSchema = z.object({
  title: z.string({ error: '비교 제목은 문자로 입력해 주세요.' }),
  budget: z.number({ error: '예산은 숫자로 입력해 주세요.' }).nullable(),
  purpose: z.string({ error: '구매 목적은 문자로 입력해 주세요.' }),
  preferredStyle: z.string({ error: '선호 스타일은 문자로 입력해 주세요.' }),
}) satisfies z.ZodType<PurchaseConditions>
