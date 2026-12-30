import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { fn } from 'storybook/test'
import { ComparisonCard } from './ComparisonCard'

const sampleImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="320" height="180"%3E%3Crect width="320" height="180" fill="%2394a3b8"/%3E%3C/svg%3E'

const meta = {
  title: 'Comparisons/ComparisonCard',
  component: ComparisonCard,
  tags: ['autodocs'],
  args: {
    comparison: { id: '1', title: '새 운동화 비교', status: 'draft', thumbnailUrl: null },
    onDelete: fn(),
  },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div className="max-w-sm">
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonCard>

export default meta
type Story = StoryObj<typeof meta>

export const Draft: Story = {}

export const Published: Story = {
  args: {
    comparison: { id: '2', title: '겨울 아우터 비교', status: 'published', thumbnailUrl: null },
  },
}

export const WithImage: Story = {
  args: {
    comparison: {
      id: '3',
      title: '출근 가방 비교',
      status: 'published',
      thumbnailUrl: sampleImage,
    },
  },
}

export const ImageError: Story = {
  args: {
    comparison: {
      id: '4',
      title: '이미지 로딩 실패',
      status: 'published',
      thumbnailUrl: '/missing-image.png',
    },
  },
}

export const LongTitle: Story = {
  args: {
    comparison: {
      id: '5',
      title: '출퇴근과 주말 러닝에 모두 신을 수 있는 가볍고 튼튼한 겨울 운동화 후보 비교 페이지',
      status: 'draft',
      thumbnailUrl: null,
    },
  },
}
