import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { ProductFormDialog } from './ProductFormDialog'

const meta = {
  title: 'Comparisons/ProductFormDialog',
  component: ProductFormDialog,
  args: { open: true, onOpenChange: fn(), product: null },
} satisfies Meta<typeof ProductFormDialog>

export default meta
type Story = StoryObj<typeof meta>

async function findDialog(canvasElement: HTMLElement) {
  const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
    name: '상품 등록 · 수정',
  })
  return { dialog, content: within(dialog) }
}

export const Create: Story = {
  play: async ({ canvasElement, args }) => {
    const { dialog, content } = await findDialog(canvasElement)
    await expect(dialog).toHaveAccessibleDescription('비교할 새 상품을 등록합니다.')
    for (const input of content.getAllByRole('textbox')) await expect(input).toHaveValue('')
    for (const button of content.getAllByRole('button')) {
      if (button.textContent === '취소') await expect(button).toBeEnabled()
      else await expect(button).toBeDisabled()
    }
    await userEvent.click(content.getByRole('button', { name: '취소' }))
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  },
}

export const Edit: Story = {
  args: { product: { id: 'a', name: '상품 A', price: 89000 } },
  play: async ({ canvasElement, args }) => {
    const { dialog, content } = await findDialog(canvasElement)
    await expect(dialog).toHaveAccessibleDescription('상품 A 정보를 수정합니다.')
    await expect(content.getByRole('textbox', { name: '상품명' })).toHaveValue('상품 A')
    await expect(content.getByRole('textbox', { name: '가격' })).toHaveValue('89,000원')
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  },
}
