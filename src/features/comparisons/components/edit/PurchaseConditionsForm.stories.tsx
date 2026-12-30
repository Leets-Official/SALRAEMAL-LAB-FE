import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { DEFAULT_PURCHASE_CONDITIONS, PURCHASE_CONDITION_FIELDS } from '../../constants'
import { purchaseConditionsSchema } from '../../schema'
import { PurchaseConditionsForm } from './PurchaseConditionsForm'
import { PurchaseConditionsProvider } from './PurchaseConditionsProvider'

const meta = {
  title: 'Comparisons/PurchaseConditionsForm',
  component: PurchaseConditionsProvider,
  args: {
    children: <PurchaseConditionsForm />,
    defaultValues: {
      title: '겨울 아우터 비교',
      budget: 150000,
      purpose: '일상 / 통학',
      preferredStyle: '미니멀 · 캐주얼',
    },
  },
} satisfies Meta<typeof PurchaseConditionsProvider>

export default meta
type Story = StoryObj<typeof meta>

function setup(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  const input = (label: string) => canvas.getByRole<HTMLInputElement>('textbox', { name: label })
  const expectDirty = async (...labels: string[]) => {
    await expect(canvas.getByRole('form', { name: '구매 조건' })).toHaveAttribute(
      'data-dirty',
      String(labels.length > 0),
    )
    const dirty = PURCHASE_CONDITION_FIELDS.filter(
      ({ label }) => input(label).dataset.dirty === 'true',
    )
    await expect(dirty.map(({ label }) => label)).toEqual(labels)
  }
  return { input, expectDirty }
}

export const Default: Story = {}

export const Empty: Story = {
  args: { defaultValues: DEFAULT_PURCHASE_CONDITIONS },
}

export const DirtyState: Story = {
  play: async ({ canvasElement }) => {
    const { input, expectDirty } = setup(canvasElement)
    await expectDirty()

    for (const { label } of PURCHASE_CONDITION_FIELDS) {
      const initial = input(label).value
      await userEvent.clear(input(label))
      await userEvent.type(input(label), label === '예산' ? '99000' : '수정한 값')
      await expect(input(label)).toHaveValue(label === '예산' ? '99,000원' : '수정한 값')
      await expectDirty(label)
      await userEvent.clear(input(label))
      await userEvent.type(input(label), initial)
      await expectDirty()
    }

    await userEvent.type(input('비교 제목'), '!')
    await userEvent.type(input('예산'), '0')
    await expectDirty('비교 제목', '예산')
    await userEvent.type(input('비교 제목'), '{Backspace}')
    await expectDirty('예산')
  },
}

export const BudgetEditing: Story = {
  play: async ({ canvasElement }) => {
    const { input, expectDirty } = setup(canvasElement)
    const budget = input('예산')
    const typeAt = (caret: number, text: string) =>
      userEvent.type(budget, text, { initialSelectionStart: caret, initialSelectionEnd: caret })
    const expectBudget = async (value: string, caret: number) => {
      await expect(budget).toHaveValue(value)
      await expect(budget.selectionStart).toBe(caret)
    }

    await expectBudget('150,000원', budget.selectionStart ?? 0)
    await typeAt(1, '2')
    await expectBudget('1,250,000원', 3)
    await typeAt(3, '{Backspace}')
    await expectBudget('150,000원', 1)
    await expectDirty()
    await typeAt(2, 'a')
    await expectBudget('150,000원', 2)
    await typeAt(8, '{Backspace}')
    await expectBudget('15,000원', 6)
    await typeAt(2, '{Delete}')
    await expectBudget('1,500원', 3)
    await typeAt(0, '0')
    await expectBudget('1,500원', 0)

    await userEvent.clear(budget)
    await expect(budget).toHaveValue('')
    await userEvent.tab()
    await expect(budget).toHaveValue('')
    await expectDirty('예산')
    await userEvent.type(budget, '0')
    await expect(budget).toHaveValue('0원')
  },
}

const BUDGET_ERROR = '예산은 숫자로 입력해 주세요.'
const VALID_CONDITIONS = meta.args.defaultValues
// 화면 입력으로는 만들 수 없는 값으로, 잘못된 초기 데이터가 전달된 상황을 재현함
const INVALID_BUDGET_CONDITIONS = { ...VALID_CONDITIONS, budget: Number.NaN }

export const SchemaRules: Story = {
  play: async () => {
    const accepts = (values: object) =>
      purchaseConditionsSchema.safeParse({ ...VALID_CONDITIONS, ...values }).success

    await expect(accepts({})).toBe(true)
    await expect(accepts(DEFAULT_PURCHASE_CONDITIONS)).toBe(true)
    for (const budget of [Number.NaN, Infinity, '150,000원', undefined]) {
      await expect(accepts({ budget })).toBe(false)
    }
    for (const name of ['title', 'purpose', 'preferredStyle']) {
      await expect(accepts({ [name]: null })).toBe(false)
    }
    await expect(purchaseConditionsSchema.parse(VALID_CONDITIONS)).toEqual(VALID_CONDITIONS)
  },
}

export const ValidInput: Story = {
  play: async ({ canvasElement }) => {
    const { input, expectDirty } = setup(canvasElement)
    for (const { label } of PURCHASE_CONDITION_FIELDS) {
      await userEvent.type(input(label), '1')
      await userEvent.tab()
    }
    await expectDirty(...PURCHASE_CONDITION_FIELDS.map(({ label }) => label))
    for (const { label } of PURCHASE_CONDITION_FIELDS) {
      await expect(input(label)).toBeValid()
      await expect(input(label)).not.toHaveAttribute('aria-describedby')
    }
  },
}

export const InvalidBudget: Story = {
  args: { defaultValues: INVALID_BUDGET_CONDITIONS },
  play: async ({ canvasElement }) => {
    const { input } = setup(canvasElement)
    const canvas = within(canvasElement)
    const budget = input('예산')
    await expect(budget).toHaveValue('')
    await expect(canvas.queryByText(BUDGET_ERROR)).not.toBeInTheDocument()

    await userEvent.click(budget)
    await userEvent.tab()
    await canvas.findByText(BUDGET_ERROR)
    await expect(budget).toHaveAttribute('aria-invalid', 'true')
    await expect(budget).toHaveAccessibleDescription(BUDGET_ERROR)
    for (const label of ['비교 제목', '구매 목적', '선호 스타일']) {
      await expect(input(label)).toBeValid()
      await expect(input(label)).not.toHaveAttribute('aria-describedby')
    }

    await userEvent.type(budget, '99000')
    await waitFor(() => expect(canvas.queryByText(BUDGET_ERROR)).not.toBeInTheDocument())
    await expect(budget).toHaveValue('99,000원')
    await expect(budget).not.toHaveAttribute('aria-invalid')
    await expect(budget).not.toHaveAttribute('aria-describedby')
  },
}

function SwitchExample() {
  const [invalid, setInvalid] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setInvalid(false)}>
        다른 비교 열기
      </button>
      <PurchaseConditionsProvider
        key={String(invalid)}
        defaultValues={invalid ? INVALID_BUDGET_CONDITIONS : VALID_CONDITIONS}
      >
        <PurchaseConditionsForm />
      </PurchaseConditionsProvider>
    </>
  )
}

export const SwitchClearsErrors: Story = {
  render: () => <SwitchExample />,
  play: async ({ canvasElement }) => {
    const { input, expectDirty } = setup(canvasElement)
    const canvas = within(canvasElement)
    await userEvent.click(input('예산'))
    await userEvent.tab()
    await canvas.findByText(BUDGET_ERROR)

    await userEvent.click(canvas.getByRole('button', { name: '다른 비교 열기' }))
    await expect(canvas.queryByText(BUDGET_ERROR)).not.toBeInTheDocument()
    await expect(input('예산')).toHaveValue('150,000원')
    await expect(input('예산')).toBeValid()
    await expectDirty()
  },
}

export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const { input, expectDirty } = setup(canvasElement)
    const labels = PURCHASE_CONDITION_FIELDS.map(({ label }) => label)
    const initialValues = labels.map((label) => input(label).value)

    for (const label of labels) {
      await userEvent.tab()
      await expect(input(label)).toHaveFocus()
    }
    for (const label of labels.slice(0, -1).reverse()) {
      await userEvent.tab({ shift: true })
      await expect(input(label)).toHaveFocus()
    }

    // 입력 중 포커스가 유지되고 다른 필드 값이 바뀌지 않는지 확인함
    await userEvent.keyboard('{End} 수정')
    await expect(input('비교 제목')).toHaveFocus()
    await expect(labels.map((label) => input(label).value)).toEqual([
      `${initialValues[0]} 수정`,
      ...initialValues.slice(1),
    ])
    await expectDirty('비교 제목')
  },
}

export const LabelAssociation: Story = {
  play: async ({ canvasElement }) => {
    const { input } = setup(canvasElement)
    const canvas = within(canvasElement)
    await expect(canvas.getAllByRole('textbox')).toHaveLength(PURCHASE_CONDITION_FIELDS.length)
    for (const { label } of PURCHASE_CONDITION_FIELDS) {
      await userEvent.click(canvas.getByText(label, { selector: 'label' }))
      await expect(input(label)).toHaveFocus()
    }
    const ids = [...canvasElement.querySelectorAll('[id]')].map(({ id }) => id)
    await expect(new Set(ids).size).toBe(ids.length)
  },
}
