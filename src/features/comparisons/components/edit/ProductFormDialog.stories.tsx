import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { ProductFormDialog } from './ProductFormDialog'

const meta = {
  title: 'Comparisons/ProductFormDialog',
  component: ProductFormDialog,
  args: { open: true, onOpenChange: fn(), product: null, onSubmit: fn() },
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
      if (['취소', '등록 / 수정 완료'].includes(button.textContent))
        await expect(button).toBeEnabled()
      else await expect(button).toBeDisabled()
    }
    await userEvent.click(content.getByRole('button', { name: '취소' }))
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  },
}

export const Edit: Story = {
  args: { product: { id: 'a', name: '상품 A', price: 89000, url: 'https://example.com/a' } },
  play: async ({ canvasElement, args }) => {
    const { dialog, content } = await findDialog(canvasElement)
    await expect(dialog).toHaveAccessibleDescription('상품 A 정보를 수정합니다.')
    await expect(content.getByRole('textbox', { name: '상품명' })).toHaveValue('상품 A')
    await expect(content.getByRole('textbox', { name: '가격' })).toHaveValue('89,000원')
    await expect(content.getByRole('textbox', { name: '상품 URL' })).toHaveValue(
      'https://example.com/a',
    )
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  },
}

export const Validation: Story = {
  play: async ({ canvasElement, args }) => {
    const { content } = await findDialog(canvasElement)
    const submit = content.getByRole('button', { name: '등록 / 수정 완료' })
    const cases = [
      {
        label: '상품명',
        error: '상품명을 입력해 주세요.',
        invalid: ['   '],
        valid: ' 새 상품 ',
      },
      {
        label: '가격',
        error: '올바른 상품 가격을 입력해 주세요.',
        invalid: ['-1', '1.5', '가격', ',', '원', '99999999999999999999'],
        valid: '89,000',
      },
      {
        label: '상품 URL',
        error: '올바른 상품 URL을 입력해 주세요.',
        invalid: ['example.com', 'https://', 'javascript:alert(1)', 'ftp://example.com'],
        valid: 'https://example.com/a',
      },
    ]

    await userEvent.click(submit)
    await content.findByText('상품명을 입력해 주세요.')
    await expect(content.getByText('올바른 상품 가격을 입력해 주세요.')).toBeInTheDocument()
    await expect(content.queryByText('올바른 상품 URL을 입력해 주세요.')).not.toBeInTheDocument()
    await waitFor(() => expect(content.getByRole('textbox', { name: '상품명' })).toHaveFocus())

    for (const { label, error, invalid, valid } of cases) {
      const input = content.getByRole('textbox', { name: label })
      for (const value of invalid) {
        await userEvent.clear(input)
        await userEvent.type(input, value)
        await userEvent.click(submit)
        await content.findByText(error)
        await expect(input).toHaveAttribute('aria-invalid', 'true')
        await expect(input).toHaveAccessibleDescription(error)
      }
      await userEvent.clear(input)
      await userEvent.type(input, valid)
      await waitFor(() => expect(content.queryByText(error)).not.toBeInTheDocument())
      await expect(input).not.toHaveAttribute('aria-invalid')
    }

    await expect(args.onSubmit).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    await waitFor(() =>
      expect(args.onSubmit).toHaveBeenCalledExactlyOnceWith({
        name: '새 상품',
        price: 89000,
        url: 'https://example.com/a',
      }),
    )
  },
}
