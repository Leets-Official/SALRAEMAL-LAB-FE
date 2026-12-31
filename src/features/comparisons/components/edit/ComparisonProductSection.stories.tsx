import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import { ComparisonProductSection } from './ComparisonProductSection'
import { createImageFile, getFileInput } from './story-images'

const meta = {
  title: 'Comparisons/ComparisonProductSection',
  component: ComparisonProductSection,
  args: {
    initialProducts: [
      { id: 'a', name: '상품 A', price: 89000, url: 'https://example.com/a' },
      { id: 'b', name: '상품 B', price: 119000, url: '' },
      { id: 'c', name: '상품 C', price: 50000, url: '' },
    ],
  },
} satisfies Meta<typeof ComparisonProductSection>

export default meta
type Story = StoryObj<typeof meta>

function setup(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  const body = within(canvasElement.ownerDocument.body)
  return {
    canvas,
    openForm: async (trigger: HTMLElement) => {
      await userEvent.click(trigger)
      return within(await body.findByRole('dialog', { name: '상품 등록 · 수정' }))
    },
    expectClosed: async (trigger: HTMLElement) => {
      await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument())
      await waitFor(() => expect(trigger).toHaveFocus())
    },
    cardTexts: () =>
      canvas
        .queryAllByRole('article')
        .map((card) => [
          within(card).getByRole('heading').textContent,
          within(card).getByText(/원$/).textContent,
          within(card).queryByRole('link')?.getAttribute('href') ?? null,
        ]),
  }
}

export const AddFirstProducts: Story = {
  args: { initialProducts: [] },
  play: async ({ canvasElement }) => {
    const { canvas, openForm, expectClosed, cardTexts } = setup(canvasElement)
    const [trigger] = canvas.getAllByRole('button', { name: '+ 상품 추가' })
    if (!trigger) throw new Error('상품 추가 버튼이 없습니다.')
    await expect(canvas.getByRole('heading', { name: '비교 상품 0개' })).toBeInTheDocument()

    let form = await openForm(trigger)
    await userEvent.click(form.getByRole('button', { name: '등록 / 수정 완료' }))
    await form.findByText('상품명을 입력해 주세요.')
    await expect(cardTexts()).toEqual([])
    await userEvent.type(form.getByRole('textbox', { name: '상품명' }), '  첫 상품  ')
    await userEvent.type(form.getByRole('textbox', { name: '가격' }), '12,000')
    await userEvent.type(form.getByRole('textbox', { name: '상품 URL' }), 'https://example.com/1')
    await userEvent.dblClick(form.getByRole('button', { name: '등록 / 수정 완료' }))
    await expectClosed(trigger)
    await expect(cardTexts()).toEqual([['첫 상품', '12,000원', 'https://example.com/1']])

    form = await openForm(trigger)
    for (const input of form.getAllByRole('textbox')) await expect(input).toHaveValue('')
    await expect(form.queryByText('상품명을 입력해 주세요.')).not.toBeInTheDocument()
    await userEvent.type(form.getByRole('textbox', { name: '상품명' }), '둘째 상품')
    await userEvent.type(form.getByRole('textbox', { name: '가격' }), '0{Enter}')
    await expectClosed(trigger)
    await expect(cardTexts()).toEqual([
      ['첫 상품', '12,000원', 'https://example.com/1'],
      ['둘째 상품', '0원', null],
    ])
    await expect(canvas.getByRole('heading', { name: '비교 상품 2개' })).toBeInTheDocument()
  },
}

export const EditOnlyTarget: Story = {
  play: async ({ canvasElement }) => {
    const { canvas, openForm, expectClosed, cardTexts } = setup(canvasElement)
    const before = cardTexts()
    const trigger = canvas.getByRole('button', { name: '상품 B 수정' })

    let form = await openForm(trigger)
    await userEvent.clear(form.getByRole('textbox', { name: '상품명' }))
    await userEvent.keyboard('{Enter}')
    await form.findByText('상품명을 입력해 주세요.')
    await userEvent.click(form.getByRole('button', { name: '취소' }))
    await expectClosed(trigger)
    await expect(cardTexts()).toEqual(before)

    form = await openForm(trigger)
    const name = form.getByRole('textbox', { name: '상품명' })
    await expect(name).toHaveValue('상품 B')
    await expect(name).not.toHaveAttribute('aria-invalid')
    await userEvent.type(name, ' 특가')
    const price = form.getByRole('textbox', { name: '가격' })
    await userEvent.clear(price)
    await userEvent.type(price, '99000')
    await userEvent.type(form.getByRole('textbox', { name: '상품 URL' }), 'http://example.com/b')
    await userEvent.click(form.getByRole('button', { name: '등록 / 수정 완료' }))
    await expectClosed(trigger)
    await expect(cardTexts()).toEqual([
      before[0],
      ['상품 B 특가', '99,000원', 'http://example.com/b'],
      before[2],
    ])
    await expect(canvas.getByRole('heading', { name: '비교 상품 3개' })).toBeInTheDocument()

    form = await openForm(canvas.getByRole('button', { name: '상품 A 수정' }))
    await expect(form.getByRole('textbox', { name: '상품 URL' })).toHaveValue(
      'https://example.com/a',
    )
    await userEvent.keyboard('{Escape}')
  },
}

export const ProductImages: Story = {
  play: async ({ canvasElement }) => {
    const created = spyOn(URL, 'createObjectURL')
    const revoked = spyOn(URL, 'revokeObjectURL')
    const liveUrls = () => {
      const urls = new Set(created.mock.results.map(({ value }) => value as string))
      for (const [url] of revoked.mock.calls) urls.delete(url)
      return [...urls]
    }
    const { canvas, openForm, expectClosed } = setup(canvasElement)
    const trigger = canvas.getByRole('button', { name: '상품 A 수정' })
    const cardImage = () =>
      canvas.queryByRole<HTMLImageElement>('img', { name: '상품 A 상품 이미지' })
    const png = await createImageFile('a.png')
    const replacement = await createImageFile('b.png', 20, 60)
    const submit = async (form: Awaited<ReturnType<typeof openForm>>) => {
      await userEvent.click(form.getByRole('button', { name: '등록 / 수정 완료' }))
      await expectClosed(trigger)
    }
    const upload = async (form: Awaited<ReturnType<typeof openForm>>, file: File) => {
      const button = form.getByRole('button', { name: '이미지 선택 / 등록' })
      await userEvent.upload(getFileInput(button), file)
      await form.findByRole('img', { name: '상품 이미지 미리보기' })
    }

    let form = await openForm(trigger)
    await upload(form, png)
    const review = form.getByRole('group', { name: '리뷰 캡처' })
    await userEvent.upload(
      getFileInput(within(review).getByRole('button', { name: '캡처 붙여넣기' })),
      replacement,
    )
    await expect(cardImage()).toBeNull()
    await submit(form)
    await waitFor(() => expect(cardImage()?.naturalWidth).toBe(40))
    await expect(canvas.getAllByRole('img')).toHaveLength(1)
    await expect(liveUrls()).toEqual([cardImage()?.src])

    form = await openForm(trigger)
    await expect(form.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual([
      '상품 이미지 미리보기',
      '리뷰 캡처 미리보기',
    ])
    await upload(form, replacement)
    await userEvent.click(form.getByRole('button', { name: '리뷰 캡처 제거' }))
    await userEvent.click(form.getByRole('button', { name: '취소' }))
    await expectClosed(trigger)
    await expect(cardImage()?.naturalWidth).toBe(40)
    await expect(liveUrls()).toEqual([cardImage()?.src])

    form = await openForm(trigger)
    await expect(form.getByRole('img', { name: '리뷰 캡처 미리보기' })).toBeInTheDocument()
    await upload(form, replacement)
    await submit(form)
    await waitFor(() => expect(cardImage()?.naturalWidth).toBe(20))
    await expect(liveUrls()).toEqual([cardImage()?.src])

    form = await openForm(trigger)
    await userEvent.click(form.getByRole('button', { name: '상품 이미지 제거' }))
    await submit(form)
    await expect(cardImage()).toBeNull()
    await expect(liveUrls()).toEqual([])
  },
}

export const DeleteProducts: Story = {
  play: async ({ canvasElement }) => {
    const created = spyOn(URL, 'createObjectURL')
    const revoked = spyOn(URL, 'revokeObjectURL')
    const { canvas, openForm, expectClosed, cardTexts } = setup(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const getButton = (name: string) => canvas.getByRole('button', { name })
    const names = () => cardTexts().map(([name]) => name)
    const openDelete = async (name: string) => {
      await userEvent.click(getButton(`${name} 삭제`))
      const dialog = await body.findByRole('dialog', { name: '상품을 삭제하시겠습니까?' })
      await expect(dialog).toHaveAccessibleDescription(new RegExp(`'${name}'`))
      const content = within(dialog)
      const cancel = content.getByRole('button', { name: '취소' })
      await waitFor(() => expect(cancel).toHaveFocus())
      return { cancel, confirm: content.getByRole('button', { name: '삭제' }) }
    }

    const editTrigger = getButton('상품 B 수정')
    let form = await openForm(editTrigger)
    await userEvent.upload(
      getFileInput(form.getByRole('button', { name: '이미지 선택 / 등록' })),
      await createImageFile('b.png'),
    )
    const review = form.getByRole('group', { name: '리뷰 캡처' })
    await userEvent.upload(
      getFileInput(within(review).getByRole('button', { name: '캡처 붙여넣기' })),
      await createImageFile('review.png'),
    )
    await userEvent.click(form.getByRole('button', { name: '등록 / 수정 완료' }))
    await expectClosed(editTrigger)
    const imageUrl = canvas.getByRole<HTMLImageElement>('img', { name: '상품 B 상품 이미지' }).src

    const before = cardTexts()
    await userEvent.click((await openDelete('상품 B')).cancel)
    await expectClosed(getButton('상품 B 삭제'))
    await openDelete('상품 B')
    await userEvent.keyboard('{Escape}')
    await expectClosed(getButton('상품 B 삭제'))
    await expect(cardTexts()).toEqual(before)
    await expect(revoked).not.toHaveBeenCalledWith(imageUrl)

    await userEvent.dblClick((await openDelete('상품 A')).confirm)
    await expectClosed(getButton('상품 B 수정'))
    await expect(names()).toEqual(['상품 B', '상품 C'])
    await expect(canvas.getByRole('heading', { name: '비교 상품 2개' })).toBeInTheDocument()
    await expect(revoked).not.toHaveBeenCalledWith(imageUrl)

    await userEvent.click((await openDelete('상품 C')).confirm)
    await expectClosed(getButton('상품 B 수정'))
    form = await openForm(getButton('상품 B 수정'))
    await expect(form.getByRole('img', { name: '상품 이미지 미리보기' })).toBeInTheDocument()
    await expect(form.getByRole('img', { name: '리뷰 캡처 미리보기' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await expectClosed(getButton('상품 B 수정'))

    await openDelete('상품 B')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const [, addTile] = canvas.getAllByRole('button', { name: '+ 상품 추가' })
    if (!addTile) throw new Error('상품 추가 버튼이 없습니다.')
    await expectClosed(addTile)
    await expect(names()).toEqual([])
    await expect(canvas.getByRole('heading', { name: '비교 상품 0개' })).toBeInTheDocument()
    await expect(revoked.mock.calls.map(([url]) => url).sort()).toEqual(
      created.mock.results.map(({ value }) => value as string).sort(),
    )

    form = await openForm(addTile)
    await userEvent.type(form.getByRole('textbox', { name: '상품명' }), '새 상품')
    await userEvent.type(form.getByRole('textbox', { name: '가격' }), '1000{Enter}')
    await expectClosed(addTile)
    await expect(names()).toEqual(['새 상품'])
  },
}
