import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { DeleteComparisonDialog } from './DeleteComparisonDialog'

const meta = {
  title: 'Comparisons/DeleteComparisonDialog',
  component: DeleteComparisonDialog,
  args: {
    open: true,
    onOpenChange: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof DeleteComparisonDialog>

export default meta
type Story = StoryObj<typeof meta>

async function findDialog(canvasElement: HTMLElement) {
  const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
    name: '페이지 삭제 확인',
  })
  const content = within(dialog)
  return {
    dialog,
    cancel: content.getByRole('button', { name: '취소' }),
    confirm: content.getByRole('button', { name: '삭제' }),
  }
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const { dialog } = await findDialog(canvasElement)
    await expect(dialog).toHaveAccessibleDescription(
      /이 비교 페이지를 삭제할까요\?\s공유 링크도 함께 접근할 수 없게 됩니다\./,
    )
  },
}

export const Cancel: Story = {
  play: async ({ canvasElement, args }) => {
    const { cancel } = await findDialog(canvasElement)
    await userEvent.click(cancel)
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    await expect(args.onConfirm).not.toHaveBeenCalled()
  },
}

export const Confirm: Story = {
  play: async ({ canvasElement, args }) => {
    const { confirm } = await findDialog(canvasElement)
    await userEvent.click(confirm)
    await expect(args.onConfirm).toHaveBeenCalledOnce()
  },
}

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const { cancel, confirm } = await findDialog(canvasElement)
    await waitFor(() => expect(cancel).toHaveFocus())
    await userEvent.tab()
    await expect(confirm).toHaveFocus()
    await userEvent.tab()
    await expect(cancel).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(confirm).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onConfirm).toHaveBeenCalledOnce()
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  },
}
