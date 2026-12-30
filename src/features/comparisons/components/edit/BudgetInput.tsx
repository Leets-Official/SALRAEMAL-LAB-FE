import type { ChangeEvent } from 'react'
import { useController, type Control } from 'react-hook-form'
import { Input, type InputProps } from '@/components/ui/Input'
import { formatBudget, parseBudget } from '../../budget'
import type { PurchaseConditions } from '../../types'

const countDigits = (text: string) => text.replace(/\D/g, '').length

function getCaretPosition(text: string, digitCount: number) {
  let position = 0
  for (let count = 0; count < digitCount && position < text.length; position++) {
    if (/\d/.test(text.charAt(position))) count++
  }
  return position
}

export type BudgetInputProps = Omit<
  InputProps,
  'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'ref'
> & {
  control: Control<PurchaseConditions>
}

// 표시값(150,000원)과 폼 값(150000)이 달라 register 대신 useController로 연결함
export function BudgetInput({ control, ...props }: BudgetInputProps) {
  const {
    field: { ref, name, value, onChange, onBlur },
  } = useController({ control, name: 'budget' })

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const inputType = (event.nativeEvent as InputEvent).inputType
    let digits = input.value.replace(/\D/g, '')
    let caretDigits = countDigits(input.value.slice(0, input.selectionStart ?? input.value.length))

    // 쉼표나 '원'만 지워진 경우 재포맷으로 되살아나므로 인접한 숫자를 대신 삭제함
    if (digits === String(value ?? '')) {
      if (inputType === 'deleteContentBackward' && caretDigits > 0) {
        caretDigits--
        digits = digits.slice(0, caretDigits) + digits.slice(caretDigits + 1)
      } else if (inputType === 'deleteContentForward') {
        digits = digits.slice(0, caretDigits) + digits.slice(caretDigits + 1)
      }
    }

    const budget = parseBudget(digits)
    const leadingZeros = digits.length - digits.replace(/^0+(?=\d)/, '').length

    // React가 값을 다시 쓰면 커서가 끝으로 이동하므로 포맷과 커서를 먼저 반영함
    input.value = formatBudget(budget)
    const caret = getCaretPosition(input.value, Math.max(0, caretDigits - leadingZeros))
    input.setSelectionRange(caret, caret)
    onChange(budget)
  }

  return (
    <Input
      {...props}
      ref={ref}
      name={name}
      inputMode="numeric"
      value={formatBudget(value)}
      onBlur={onBlur}
      onChange={handleChange}
    />
  )
}
