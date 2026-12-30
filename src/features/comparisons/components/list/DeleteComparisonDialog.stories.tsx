import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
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

export const Deleting: Story = {
  args: { isDeleting: true },
  play: async ({ canvasElement, args }) => {
    const { dialog, cancel, confirm } = await findDialog(canvasElement)
    await expect(confirm).toBeDisabled()
    await expect(confirm).toHaveAttribute('aria-busy', 'true')
    await expect(cancel).toHaveAttribute('aria-disabled', 'true')
    await waitFor(() => expect(cancel).toHaveFocus())
    await userEvent.tab()
    await expect(cancel).toHaveFocus()

    await userEvent.click(confirm, { pointerEventsCheck: 0 })
    await userEvent.click(cancel)
    await userEvent.keyboard('{Escape}')
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]')
    if (!(overlay instanceof HTMLElement)) throw new Error('Dialog overlay가 없습니다.')
    await userEvent.click(overlay)

    await expect(args.onConfirm).not.toHaveBeenCalled()
    await expect(args.onOpenChange).not.toHaveBeenCalled()
    await expect(dialog).toBeInTheDocument()
  },
}

export const FocusWhenDeletingStarts: Story = {
  render: function Render(args) {
    const [isDeleting, setIsDeleting] = useState(false)
    return (
      <DeleteComparisonDialog
        {...args}
        isDeleting={isDeleting}
        onConfirm={() => {
          args.onConfirm()
          setIsDeleting(true)
        }}
      />
    )
  },
  play: async ({ canvasElement, args }) => {
    const { cancel, confirm } = await findDialog(canvasElement)
    await userEvent.dblClick(confirm)
    await expect(args.onConfirm).toHaveBeenCalledOnce()
    await expect(confirm).toBeDisabled()
    await waitFor(() => expect(cancel).toHaveFocus())
  },
}
