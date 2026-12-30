import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { AutoSaveStatus } from './AutoSaveStatus'

const meta = {
  title: 'Comparisons/AutoSaveStatus',
  component: AutoSaveStatus,
  args: { isDirty: false },
} satisfies Meta<typeof AutoSaveStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Clean: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status').textContent).toBe('변경 사항 없음')
  },
}

export const Dirty: Story = {
  args: { isDirty: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status').textContent).toBe(
      '저장되지 않은 변경 사항',
    )
  },
}
