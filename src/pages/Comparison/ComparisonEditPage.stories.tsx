import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link, MemoryRouter } from 'react-router'
import { expect, userEvent, within } from 'storybook/test'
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
