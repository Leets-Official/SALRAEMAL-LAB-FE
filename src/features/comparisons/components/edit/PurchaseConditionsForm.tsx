import { useId } from 'react'
import { useFormContext, useFormState } from 'react-hook-form'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { PURCHASE_CONDITION_FIELDS } from '../../constants'
import type { PurchaseConditions } from '../../types'
import { BudgetInput } from './BudgetInput'

const FIELD_CLASS_NAME = 'flex min-w-0 flex-col gap-1.5'
const LABEL_CLASS_NAME = 'text-xs font-medium text-gray-600'
const CONTROL_CLASS_NAME =
  'h-10 w-full min-w-0 rounded border border-gray-300 bg-white px-3 text-sm text-gray-900 focus-visible:outline-2 focus-visible:outline-gray-900 aria-invalid:border-red-700'

export function PurchaseConditionsForm() {
  const headingId = useId()
  const { control, register } = useFormContext<PurchaseConditions>()
  const { dirtyFields, errors, isDirty } = useFormState({ control })

  return (
    // 제출 처리 연결 전 Enter 키로 페이지가 새로고침되는 것을 방지함
    <form
      aria-labelledby={headingId}
      // 화면에 표시하지 않고 변경 여부만 노출함
      data-dirty={isDirty}
      className="rounded-md border border-gray-200 bg-white p-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <h2 id={headingId} className="text-base font-bold text-gray-900">
        구매 조건
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        {PURCHASE_CONDITION_FIELDS.map(({ name, label }) => (
          <Field
            key={name}
            className={FIELD_CLASS_NAME}
            label={label}
            labelClassName={LABEL_CLASS_NAME}
            error={errors[name]?.message}
            errorClassName="text-xs text-red-700"
          >
            {(controlProps) => {
              const props = {
                ...controlProps,
                'data-dirty': Boolean(dirtyFields[name]),
                className: CONTROL_CLASS_NAME,
              }
              if (name === 'budget') return <BudgetInput {...props} control={control} />
              return <Input {...register(name)} {...props} />
            }}
          </Field>
        ))}
      </div>
    </form>
  )
}
