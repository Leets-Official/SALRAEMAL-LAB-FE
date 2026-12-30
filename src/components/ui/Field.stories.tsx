import { zodResolver } from '@hookform/resolvers/zod'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { expect, userEvent, within } from 'storybook/test'
import { z } from 'zod'

import { Field } from './Field'
import { Input } from './Input'

// 동작 확인을 위해 호출부에서 지정하는 임시 디자인입니다.
const inputClassName =
  'w-full min-w-0 rounded border border-slate-400 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50 aria-invalid:border-red-700'
const fieldClassName = 'flex min-w-0 flex-col gap-2'
const buttonClassName =
  'rounded bg-blue-700 px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'

const meta = {
  title: 'Common/Field',
  component: Field,
  tags: ['autodocs'],
  args: {
    label: '상품명',
    description: '비교할 상품의 이름을 입력해 주세요.',
    className: fieldClassName,
    errorClassName: 'text-red-700',
    children: (controlProps) => <Input {...controlProps} className={inputClassName} />,
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Field는 하나의 입력 요소에 라벨·설명·오류를 연결합니다. children 함수가 받은 속성을 Input에 전달하세요. id는 자동 생성하며 명시할 경우 페이지 내에서 고유해야 합니다. 기존 설명은 Field의 aria-describedby로 전달하면 합쳐집니다. Input은 네이티브 속성과 ref를 지원하며 폼 라이브러리에 의존하지 않습니다. 예제 스타일은 임시이며 디자인 시스템 확정 후 공통 옵션을 추가합니다. 오류 포커스와 제출 결과 안내는 폼에서 처리합니다.',
      },
    },
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: '상품명' })
    await userEvent.click(canvas.getByText('상품명', { selector: 'label' }))
    await expect(input).toHaveFocus()
    await expect(input).toHaveAccessibleDescription('비교할 상품의 이름을 입력해 주세요.')
    await userEvent.keyboard('무선 헤드폰')
    await expect(input).toHaveValue('무선 헤드폰')
  },
}

export const Unstyled: Story = {
  args: {
    className: undefined,
    children: (controlProps) => <Input {...controlProps} />,
  },
}

export const Invalid: Story = {
  args: { error: '상품명을 입력해 주세요.' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: '상품명' })
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription(
      '비교할 상품의 이름을 입력해 주세요. 상품명을 입력해 주세요.',
    )
  },
}

export const Disabled: Story = {
  args: {
    children: (controlProps) => (
      <Input
        {...controlProps}
        className={inputClassName}
        disabled
        defaultValue="수정할 수 없는 상품"
      />
    ),
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: '상품명' })
    await expect(input).toBeDisabled()
    await userEvent.type(input, '변경')
    await expect(input).toHaveValue('수정할 수 없는 상품')
  },
}

export const ReadOnly: Story = {
  args: {
    children: (controlProps) => (
      <Input {...controlProps} className={inputClassName} readOnly defaultValue="확정된 상품" />
    ),
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: '상품명' })
    await userEvent.click(input)
    await expect(input).toHaveFocus()
    await userEvent.keyboard('변경')
    await expect(input).toHaveValue('확정된 상품')
  },
}

export const MultipleFields: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {['첫 번째 상품', '두 번째 상품'].map((label) => (
        <Field key={label} label={label} description={`${label}의 이름`} className={fieldClassName}>
          {(controlProps) => <Input {...controlProps} className={inputClassName} />}
        </Field>
      ))}
      <p id="field-story-extra-hint">가격은 원 단위로 입력합니다.</p>
      <Field
        id="field-story-price"
        label="가격"
        description="배송비를 제외해 주세요."
        aria-describedby="field-story-extra-hint"
        className={fieldClassName}
      >
        {(controlProps) => (
          <Input {...controlProps} inputMode="numeric" className={inputClassName} />
        )}
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const inputs = canvas.getAllByRole('textbox')
    await expect(new Set(inputs.map((input) => input.id)).size).toBe(inputs.length)
    for (const label of ['첫 번째 상품', '두 번째 상품', '가격']) {
      await userEvent.click(canvas.getByText(label, { selector: 'label' }))
      await expect(canvas.getByRole('textbox', { name: label })).toHaveFocus()
    }
    await expect(canvas.getByRole('textbox', { name: '가격' })).toHaveAccessibleDescription(
      '가격은 원 단위로 입력합니다. 배송비를 제외해 주세요.',
    )
  },
}

export const LongError: Story = {
  args: {
    error:
      '입력한 상품명을 확인해 주세요. 상품명에는 제품을 구별할 수 있는 이름과 모델명을 입력하고, 판매처의 광고 문구나 불필요한 특수문자는 제외해 주세요.',
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-64">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: '상품명' })
    await expect(input).toBeInvalid()
    const container = canvasElement.firstElementChild
    await expect(container).not.toBeNull()
    if (container) await expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth)
  },
}

function ControlledExample() {
  const [value, setValue] = useState('')
  return (
    <Field label="직접 관리하는 상품명" className={fieldClassName}>
      {(controlProps) => (
        <Input
          {...controlProps}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={inputClassName}
        />
      )}
    </Field>
  )
}

export const Controlled: Story = {
  render: () => <ControlledExample />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: '직접 관리하는 상품명' })
    await userEvent.type(input, '스피커')
    await expect(input).toHaveValue('스피커')
  },
}

// 예제용 검증 규칙입니다. 실제 상품 정책은 기능 구현 시 정의합니다.
const exampleSchema = z.object({ name: z.string().trim().min(1, '상품명을 입력해 주세요.') })
type ExampleValues = z.infer<typeof exampleSchema>

function FormExample() {
  const [submittedName, setSubmittedName] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExampleValues>({
    resolver: zodResolver(exampleSchema),
    defaultValues: { name: '' },
    shouldFocusError: true,
  })

  return (
    <form
      noValidate
      className="flex max-w-sm flex-col items-start gap-4"
      onSubmit={handleSubmit(({ name }) => setSubmittedName(name))}
    >
      <Field
        label="등록할 상품명"
        description="상품 이름을 입력해 주세요."
        error={errors.name?.message}
        className={`w-full ${fieldClassName}`}
        errorClassName="text-red-700"
      >
        {(controlProps) => (
          <Input {...register('name')} {...controlProps} required className={inputClassName} />
        )}
      </Field>
      <button type="submit" className={buttonClassName}>
        등록
      </button>
      <p role="status">{submittedName ? `${submittedName} 등록 완료` : '등록 전'}</p>
    </form>
  )
}

export const HookFormWithZod: Story = {
  render: () => <FormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: '등록할 상품명' })
    await userEvent.click(canvas.getByRole('button', { name: '등록' }))
    await canvas.findByText('상품명을 입력해 주세요.')
    await expect(input).toHaveFocus()
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription(
      '상품 이름을 입력해 주세요. 상품명을 입력해 주세요.',
    )
    await expect(canvas.getByRole('status')).toHaveTextContent('등록 전')
    await userEvent.type(input, '무선 헤드폰')
    await userEvent.click(canvas.getByRole('button', { name: '등록' }))
    await canvas.findByText('무선 헤드폰 등록 완료')
    await expect(input).not.toHaveAttribute('aria-invalid')
    await expect(input).toHaveAccessibleDescription('상품 이름을 입력해 주세요.')
    await expect(canvas.queryByText('상품명을 입력해 주세요.')).not.toBeInTheDocument()
  },
}
