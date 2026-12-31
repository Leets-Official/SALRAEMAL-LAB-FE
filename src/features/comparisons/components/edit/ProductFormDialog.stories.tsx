import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { ProductFormDialog } from './ProductFormDialog'
import { createImageFile, getFileInput } from './story-images'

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
      if (button.textContent === '불러오기') await expect(button).toBeDisabled()
      else await expect(button).toBeEnabled()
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

const IMAGE_FIELDS = [
  { label: '상품 이미지', button: '이미지 선택 / 등록', placeholder: '상품 이미지' },
  { label: '상품 상세정보 캡처', button: '캡처 붙여넣기', placeholder: '캡처 미리보기' },
  { label: '리뷰 캡처', button: '캡처 붙여넣기', placeholder: '캡처 미리보기' },
]

function pasteFile(file: File) {
  const clipboardData = new DataTransfer()
  clipboardData.items.add(file)
  const event = new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true })
  document.activeElement?.dispatchEvent(event)
  return event
}

export const SelectImages: Story = {
  play: async ({ canvasElement, args }) => {
    const { dialog, content } = await findDialog(canvasElement)
    const user = userEvent.setup({ applyAccept: false })
    const png = await createImageFile('a.png')
    const replacement = await createImageFile('b.png', 20, 60)
    const gif = new File(['gif'], 'a.png', { type: 'image/gif' })
    const large = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', {
      type: 'image/png',
    })
    const previewNames = () =>
      content.queryAllByRole('img').map((image) => image.getAttribute('alt'))
    const selected: string[] = []

    for (const { label, button, placeholder } of IMAGE_FIELDS) {
      const scope = label === '상품 이미지' ? dialog : content.getByRole('group', { name: label })
      const input = getFileInput(within(scope).getByRole('button', { name: button }))
      await expect(input).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp')

      await user.upload(input, png)
      selected.push(`${label} 미리보기`)
      await expect(previewNames()).toEqual(selected)
      const image = content.getByRole<HTMLImageElement>('img', { name: `${label} 미리보기` })
      await waitFor(() => expect(image.naturalWidth).toBe(40))
      await expect(image).toHaveStyle({ objectFit: 'contain' })

      for (const [file, message] of [
        [gif, 'JPG, PNG, WebP 이미지만 첨부할 수 있습니다.'],
        [large, '이미지 크기는 5MB 이하여야 합니다.'],
      ] as const) {
        await user.upload(input, file)
        await expect(content.getByRole('alert')).toHaveTextContent(message)
        await expect(image.naturalWidth).toBe(40)
      }

      await user.upload(input, replacement)
      await expect(content.queryByRole('alert')).not.toBeInTheDocument()
      await waitFor(() => expect(image.naturalWidth).toBe(20))

      await user.click(content.getByRole('button', { name: `${label} 제거` }))
      await expect(within(scope).getByText(placeholder)).toBeInTheDocument()
      await expect(dialog).toContainElement(document.activeElement as HTMLElement)
      await expect(previewNames()).toEqual(selected.slice(0, -1))
      await user.upload(input, replacement)
    }

    await user.type(content.getByRole('textbox', { name: '상품명' }), '상품')
    await user.type(content.getByRole('textbox', { name: '가격' }), '1000{Enter}')
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce())
    await expect(args.onSubmit).toHaveBeenCalledWith({
      name: '상품',
      price: 1000,
      url: '',
      imageFile: replacement,
      detailCapture: replacement,
      reviewCapture: replacement,
    })
  },
}

export const PasteCaptures: Story = {
  play: async ({ canvasElement }) => {
    const { content } = await findDialog(canvasElement)
    const detail = content.getByRole('group', { name: '상품 상세정보 캡처' })
    const review = content.getByRole('group', { name: '리뷰 캡처' })
    const first = await createImageFile('a.png')
    const second = await createImageFile('b.png', 20, 60)

    for (const label of ['상품 URL', '상품명', '가격']) {
      const input = content.getByRole('textbox', { name: label })
      await userEvent.click(input)
      await expect(pasteFile(first).defaultPrevented).toBe(false)
      await userEvent.paste('123')
      await expect(input).toHaveValue('123')
    }
    await expect(content.queryByRole('img')).not.toBeInTheDocument()

    await userEvent.click(detail)
    await expect(detail).toHaveFocus()
    await expect(pasteFile(first).defaultPrevented).toBe(true)
    const detailImage = await within(detail).findByRole<HTMLImageElement>('img')
    await waitFor(() => expect(detailImage.naturalWidth).toBe(40))
    await expect(within(review).queryByRole('img')).not.toBeInTheDocument()

    review.focus()
    pasteFile(second)
    const reviewImage = await within(review).findByRole<HTMLImageElement>('img')
    await waitFor(() => expect(reviewImage.naturalWidth).toBe(20))
    await expect(detailImage.naturalWidth).toBe(40)

    await expect(pasteFile(new File(['x'], 'a.txt', { type: 'text/plain' })).defaultPrevented).toBe(
      false,
    )
    await expect(within(review).queryByRole('alert')).not.toBeInTheDocument()
    pasteFile(new File(['x'], 'a.gif', { type: 'image/gif' }))
    await content.findByText('JPG, PNG, WebP 이미지만 첨부할 수 있습니다.')
    await expect(review).toHaveAccessibleDescription('JPG, PNG, WebP 이미지만 첨부할 수 있습니다.')
    await expect(reviewImage.naturalWidth).toBe(20)

    pasteFile(first)
    await waitFor(() => expect(reviewImage.naturalWidth).toBe(40))
    await expect(content.queryByRole('alert')).not.toBeInTheDocument()

    await userEvent.click(within(review).getByRole('button', { name: '리뷰 캡처 제거' }))
    await expect(review).toHaveFocus()
    await expect(within(detail).getByRole('img')).toBeInTheDocument()
  },
}

export const ZoomCapture: Story = {
  play: async ({ canvasElement, args }) => {
    const { dialog, content } = await findDialog(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const review = content.getByRole('group', { name: '리뷰 캡처' })
    const queryZoom = () => body.queryByRole('dialog', { name: '리뷰 캡처' })
    const image = await createImageFile('a.png', 3000, 4000)

    review.focus()
    pasteFile(image)
    const trigger = await within(review).findByRole('button', { name: '리뷰 캡처 확대 보기' })

    for (const close of ['닫기', 'Escape']) {
      await userEvent.click(trigger)
      const zoom = await body.findByRole('dialog', { name: '리뷰 캡처' })
      const original = within(zoom).getByRole<HTMLImageElement>('img', { name: '리뷰 캡처 원본' })
      await waitFor(() => expect(original.naturalWidth).toBe(3000))
      const { width, height } = original.getBoundingClientRect()
      await expect(width / height).toBeCloseTo(0.75, 1)
      await expect(width).toBeLessThan(window.innerWidth)
      await expect(height).toBeLessThan(window.innerHeight)
      await expect(pasteFile(image).defaultPrevented).toBe(false)

      if (close === '닫기') await userEvent.click(within(zoom).getByRole('button', { name: close }))
      else await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(queryZoom()).not.toBeInTheDocument())
      await expect(dialog).toBeInTheDocument()
      await waitFor(() => expect(trigger).toHaveFocus())
    }
    await expect(args.onOpenChange).not.toHaveBeenCalled()

    await userEvent.click(within(review).getByRole('button', { name: '리뷰 캡처 제거' }))
    await expect(queryZoom()).not.toBeInTheDocument()
    await expect(within(review).getByText('캡처 미리보기')).toBeInTheDocument()
  },
}
