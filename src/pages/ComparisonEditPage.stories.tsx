import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import ComparisonEditPage from './ComparisonEditPage'

const meta = {
  title: 'Pages/ComparisonEdit',
  component: ComparisonEditPage,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/comparisons/edit?comparisonId=1']}>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonEditPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
