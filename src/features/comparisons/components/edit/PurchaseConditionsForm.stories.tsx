import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { DEFAULT_PURCHASE_CONDITIONS, PURCHASE_CONDITION_FIELDS } from '../../constants'
import { PurchaseConditionsForm } from './PurchaseConditionsForm'

const meta = {
  title: 'Comparisons/PurchaseConditionsForm',
  component: PurchaseConditionsForm,
  args: {
    defaultValues: {
      title: '겨울 아우터 비교',
      budget: 150000,
      purpose: '일상 / 통학',
      preferredStyle: '미니멀 · 캐주얼',
    },
  },
} satisfies Meta<typeof PurchaseConditionsForm>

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
