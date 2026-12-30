import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link, MemoryRouter } from 'react-router'
import { ComparisonEmptyState } from './ComparisonEmptyState'

const meta = {
  title: 'Comparisons/ComparisonEmptyState',
  component: ComparisonEmptyState,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonEmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const EmptyList: Story = {
  args: {
    title: '아직 만든 비교 페이지가 없어요',
    description: '새 비교 페이지를 만들어 상품들을 비교해 보세요.',
    children: (
      <Link className="underline" to="/comparisons/edit">
        새 비교 페이지 만들기
      </Link>
    ),
  },
}

export const EmptyFilterResult: Story = {
  args: {
    title: '초안 상태의 비교 페이지가 없어요.',
    description: '다른 상태를 선택해 확인해 보세요.',
  },
}
