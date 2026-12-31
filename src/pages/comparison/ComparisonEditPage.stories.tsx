import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link, MemoryRouter } from 'react-router'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { mockComparisons } from '@/features/comparisons/mock-comparisons'
import ComparisonEditPage from './ComparisonEditPage'

const meta = {
  title: 'Pages/ComparisonEdit',
  component: ComparisonEditPage,
  parameters: { layout: 'fullscreen', initialEntry: '/comparisons/edit?comparisonId=1' },
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter initialEntries={[parameters.initialEntry]}>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonEditPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NewComparison: Story = {
  parameters: { initialEntry: '/comparisons/edit' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '새 비교 페이지 만들기',
    )
    for (const input of canvas.getAllByRole('textbox')) await expect(input).toHaveValue('')
  },
}

export const UnknownComparison: Story = {
  parameters: { initialEntry: '/comparisons/edit?comparisonId=unknown' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument()
    await expect(canvas.queryByRole('form')).not.toBeInTheDocument()
  },
}

export const ProductForm: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const openForm = async (trigger: HTMLElement) => {
      await userEvent.click(trigger)
      return within(await body.findByRole('dialog', { name: '상품 등록 · 수정' }))
    }
    const expectClosed = async (trigger: HTMLElement) => {
      await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument())
      await waitFor(() => expect(trigger).toHaveFocus())
    }
    const title = canvas.getByRole('textbox', { name: '비교 제목' })
    await userEvent.type(title, ' 미저장')

    for (const name of ['상품 A', '상품 B', '상품 A']) {
      const trigger = canvas.getByRole('button', { name: `${name} 수정` })
      const form = await openForm(trigger)
      const nameInput = form.getByRole('textbox', { name: '상품명' })
      await expect(nameInput).toHaveValue(name)
      await userEvent.type(nameInput, ' 변경')
      await userEvent.keyboard('{Escape}')
      await expectClosed(trigger)
    }

    for (const trigger of canvas.getAllByRole('button', { name: '+ 상품 추가' })) {
      const form = await openForm(trigger)
      for (const input of form.getAllByRole('textbox')) {
        await expect(input).toHaveValue('')
        await userEvent.type(input, '1')
      }
      await userEvent.click(form.getByRole('button', { name: '취소' }))
      await expectClosed(trigger)
    }

    await expect(canvas.getByRole('heading', { name: '비교 상품 2개' })).toBeInTheDocument()

    const [addTrigger] = canvas.getAllByRole('button', { name: '+ 상품 추가' })
    if (!addTrigger) throw new Error('상품 추가 버튼이 없습니다.')
    const form = await openForm(addTrigger)
    await userEvent.type(form.getByRole('textbox', { name: '상품명' }), '상품 C')
    await userEvent.type(form.getByRole('textbox', { name: '가격' }), '50000{Enter}')
    await expectClosed(addTrigger)
    await expect(canvas.getByRole('heading', { name: '비교 상품 3개' })).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: '상품 A 삭제' }))
    const dialog = await body.findByRole('dialog', { name: '상품을 삭제하시겠습니까?' })
    await userEvent.click(within(dialog).getByRole('button', { name: '삭제' }))
    await expectClosed(canvas.getByRole('button', { name: '상품 B 수정' }))
    await expect(canvas.getByRole('heading', { name: '비교 상품 2개' })).toBeInTheDocument()
    await expect(title).toHaveValue('새 운동화 비교 미저장')
    await expect(canvas.getByRole('textbox', { name: '예산' })).toHaveValue('120,000원')
  },
}

export const SwitchComparison: Story = {
  render: () => (
    <>
      <nav aria-label="비교 페이지 전환">
        {mockComparisons.map(({ id }) => (
          <Link key={id} className="mr-4 underline" to={`/comparisons/edit?comparisonId=${id}`}>
            {id}번 비교
          </Link>
        ))}
      </nav>
      <ComparisonEditPage />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const budgets: Record<string, string> = { '1': '120,000원', '2': '150,000원', '3': '' }

    for (const { id, title } of [...mockComparisons, ...mockComparisons.slice(0, 1)]) {
      await userEvent.click(canvas.getByRole('link', { name: `${id}번 비교` }))
      await expect(canvas.getByRole('textbox', { name: '비교 제목' })).toHaveValue(title)
      await expect(canvas.getByRole('textbox', { name: '예산' })).toHaveValue(budgets[id])
      const form = canvas.getByRole('form', { name: '구매 조건' })
      await expect(form).toHaveAttribute('data-dirty', 'false')
      await expect(canvas.getByRole('status').textContent).toBe('변경 사항 없음')

      await userEvent.type(canvas.getByRole('textbox', { name: '비교 제목' }), ' 미저장')
      await expect(form).toHaveAttribute('data-dirty', 'true')
      await expect(canvas.getByRole('status').textContent).toBe('저장되지 않은 변경 사항')
    }
  },
}
