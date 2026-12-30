import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DeleteComparisonDialog } from './DeleteComparisonDialog'

const meta = {
  title: 'Comparisons/DeleteComparisonDialog',
  component: DeleteComparisonDialog,
  args: {
    open: true,
    comparisonTitle: '새 운동화 비교',
    onOpenChange: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof DeleteComparisonDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongTitle: Story = {
  args: {
    comparisonTitle:
      '출퇴근과 주말 러닝에 모두 신을 수 있는 가볍고 튼튼한 겨울 운동화 후보 비교 페이지 VeryLongUnbrokenComparisonTitleForWrappingCheck1234567890',
  },
}
