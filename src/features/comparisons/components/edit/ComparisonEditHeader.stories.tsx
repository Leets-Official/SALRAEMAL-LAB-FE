import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { expect, fn, userEvent, within } from 'storybook/test'
import { DEFAULT_PURCHASE_CONDITIONS, PURCHASE_CONDITION_FIELDS } from '../../constants'
import type { PurchaseConditions } from '../../types'
import { ComparisonEditHeader } from './ComparisonEditHeader'
import { PurchaseConditionsForm } from './PurchaseConditionsForm'
import { PurchaseConditionsProvider } from './PurchaseConditionsProvider'

const CLEAN = '변경 사항 없음'
const DIRTY = '저장되지 않은 변경 사항'

const VALID_CONDITIONS: PurchaseConditions = {
  title: '겨울 아우터 비교',
  budget: 150000,
  purpose: '일상 / 통학',
  preferredStyle: '미니멀 · 캐주얼',
}

const meta = {
  title: 'Comparisons/ComparisonEditHeader',
  component: ComparisonEditHeader,
  args: { title: '비교 페이지 편집' },
  parameters: { defaultValues: VALID_CONDITIONS },
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter>
        <PurchaseConditionsProvider
          defaultValues={parameters.defaultValues ?? DEFAULT_PURCHASE_CONDITIONS}
        >
          <Story />
          <PurchaseConditionsForm />
        </PurchaseConditionsProvider>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonEditHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: '발행하기' })
    await expect(button).toBeDisabled()
  },
}

export const PublishConnected: Story = {
  args: { onPublish: fn() },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '발행하기' }))
    await expect(args.onPublish).toHaveBeenCalledOnce()
  },
}

export const FollowsFormState: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole('status')
    await expect(status.textContent).toBe(CLEAN)

    for (const { label } of PURCHASE_CONDITION_FIELDS) {
      const input = canvas.getByRole<HTMLInputElement>('textbox', { name: label })
      const initial = input.value
      await userEvent.type(input, '1')
      await expect(status.textContent).toBe(DIRTY)
      await userEvent.clear(input)
      await userEvent.type(input, initial)
      await expect(status.textContent).toBe(CLEAN)
    }
  },
}

export const IndependentOfErrors: Story = {
  // 화면 입력으로는 만들 수 없는 NaN으로 검증 오류를 재현함
  parameters: { defaultValues: { ...VALID_CONDITIONS, budget: Number.NaN } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole('status')
    const title = canvas.getByRole('textbox', { name: '비교 제목' })

    await userEvent.type(title, '!')
    await userEvent.tab()
    await userEvent.tab()
    await canvas.findByText('예산은 숫자로 입력해 주세요.')
    await expect(status.textContent).toBe(DIRTY)
    await userEvent.type(title, '{Backspace}')
    await expect(canvas.getByText('예산은 숫자로 입력해 주세요.')).toBeInTheDocument()
    await expect(status.textContent).toBe(CLEAN)
  },
}
