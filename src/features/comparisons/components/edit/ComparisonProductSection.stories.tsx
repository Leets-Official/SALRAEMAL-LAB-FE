import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { ComparisonProductSection } from './ComparisonProductSection'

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
