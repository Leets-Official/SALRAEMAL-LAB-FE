import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link, MemoryRouter } from 'react-router'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { createImageFile, getFileInput } from '@/features/comparisons/components/edit/story-images'
import { mockComparisons } from '@/features/comparisons/mock-comparisons'
import ComparisonEditPage from './ComparisonEditPage'

const meta = {
  title: 'Pages/ComparisonEdit',
  component: ComparisonEditPage,
  parameters: { layout: 'fullscreen', initialEntry: '/comparisons/edit?comparisonId=1' },
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter initialEntries={[parameters.initialEntry]}>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonEditPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NewComparison: Story = {
  parameters: { initialEntry: '/comparisons/edit' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '새 비교 페이지 만들기',
    )
    for (const input of canvas.getAllByRole('textbox')) await expect(input).toHaveValue('')
  },
}

export const UnknownComparison: Story = {
  parameters: { initialEntry: '/comparisons/edit?comparisonId=unknown' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument()
    await expect(canvas.queryByRole('form')).not.toBeInTheDocument()
  },
}

export const ProductForm: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const openForm = async (trigger: HTMLElement) => {
      await userEvent.click(trigger)
      return within(await body.findByRole('dialog', { name: '상품 등록 · 수정' }))
    }
    const expectClosed = async (trigger: HTMLElement) => {
      await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument())
      await waitFor(() => expect(trigger).toHaveFocus())
    }
    const title = canvas.getByRole('textbox', { name: '비교 제목' })
    await userEvent.type(title, ' 미저장')

    for (const name of ['상품 A', '상품 B', '상품 A']) {
      const trigger = canvas.getByRole('button', { name: `${name} 수정` })
      const form = await openForm(trigger)
      const nameInput = form.getByRole('textbox', { name: '상품명' })
      await expect(nameInput).toHaveValue(name)
      await userEvent.type(nameInput, ' 변경')
      await userEvent.keyboard('{Escape}')
      await expectClosed(trigger)
    }

    for (const trigger of canvas.getAllByRole('button', { name: '+ 상품 추가' })) {
      const form = await openForm(trigger)
      for (const input of form.getAllByRole('textbox')) {
        await expect(input).toHaveValue('')
        await userEvent.type(input, '1')
      }
      await userEvent.click(form.getByRole('button', { name: '취소' }))
      await expectClosed(trigger)
    }

    await expect(canvas.getByRole('heading', { name: '비교 상품 2개' })).toBeInTheDocument()

    const [addTrigger] = canvas.getAllByRole('button', { name: '+ 상품 추가' })
    if (!addTrigger) throw new Error('상품 추가 버튼이 없습니다.')
    const form = await openForm(addTrigger)
    await userEvent.type(form.getByRole('textbox', { name: '상품명' }), '상품 C')
    await userEvent.type(form.getByRole('textbox', { name: '가격' }), '50000{Enter}')
    await expectClosed(addTrigger)
    await expect(canvas.getByRole('heading', { name: '비교 상품 3개' })).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: '상품 A 삭제' }))
    const dialog = await body.findByRole('dialog', { name: '상품을 삭제하시겠습니까?' })
    await userEvent.click(within(dialog).getByRole('button', { name: '삭제' }))
    await expectClosed(canvas.getByRole('button', { name: '상품 B 수정' }))
    await expect(canvas.getByRole('heading', { name: '비교 상품 2개' })).toBeInTheDocument()
    await expect(title).toHaveValue('새 운동화 비교 미저장')
    await expect(canvas.getByRole('textbox', { name: '예산' })).toHaveValue('120,000원')
  },
}

export const ProductManagementFlow: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const conditions = {
      '비교 제목': '여름 샌들 비교',
      예산: '70,000원',
      '구매 목적': '여행',
      '선호 스타일': '가벼운 디자인',
    }
    const cards = () => canvas.queryAllByRole('article')
    const names = () => cards().map((card) => within(card).getByRole('heading').textContent)
    const cardImage = (name: string) =>
      canvas.queryByRole<HTMLImageElement>('img', { name: `${name} 상품 이미지` })
    const expectState = async (expected: string[]) => {
      await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument())
      await expect(names()).toEqual(expected)
      await expect(
        canvas.getByRole('heading', { name: `비교 상품 ${expected.length}개` }),
      ).toBeInTheDocument()
      for (const [name, value] of Object.entries(conditions)) {
        await expect(canvas.getByRole('textbox', { name })).toHaveValue(value)
      }
    }
    const openForm = async (name?: string) => {
      const [addButton] = canvas.getAllByRole('button', { name: '+ 상품 추가' })
      const trigger = name ? canvas.getByRole('button', { name: `${name} 수정` }) : addButton
      if (!trigger) throw new Error('모달을 여는 버튼이 없습니다.')
      await userEvent.click(trigger)
      return within(await body.findByRole('dialog', { name: '상품 등록 · 수정' }))
    }
    type Form = Awaited<ReturnType<typeof openForm>>
    const fill = async (form: Form, label: string, value: string) => {
      const input = form.getByRole('textbox', { name: label })
      await userEvent.clear(input)
      await userEvent.type(input, value)
    }
    const upload = async (scope: Form, button: string, file: File) =>
      userEvent.upload(getFileInput(scope.getByRole('button', { name: button })), file)
    const capture = (form: Form, name: string) => within(form.getByRole('group', { name }))
    const submit = async (form: Form) =>
      userEvent.click(form.getByRole('button', { name: '등록 / 수정 완료' }))
    const deleteProduct = async (name: string, action = '삭제') => {
      await userEvent.click(canvas.getByRole('button', { name: `${name} 삭제` }))
      const dialog = await body.findByRole('dialog', { name: '상품을 삭제하시겠습니까?' })
      await userEvent.click(within(dialog).getByRole('button', { name: action }))
    }

    for (const [name, value] of Object.entries(conditions)) {
      const input = canvas.getByRole('textbox', { name })
      await userEvent.clear(input)
      await userEvent.type(input, value)
    }
    await deleteProduct('상품 A')
    await deleteProduct('상품 B')
    await expectState([])

    const widths: Record<string, number> = { 하나: 41, 둘: 42, 셋: 43 }
    for (const [name, width] of Object.entries(widths)) {
      const form = await openForm()
      await fill(form, '상품명', name)
      await fill(form, '가격', '10,000원')
      await upload(
        form,
        '이미지 선택 / 등록',
        await createImageFile('main.jpg', width, 20, 'image/jpeg'),
      )
      await upload(
        capture(form, '상품 상세정보 캡처'),
        '캡처 붙여넣기',
        await createImageFile('detail.webp', width, 60, 'image/webp'),
      )
      await submit(form)
      await waitFor(() => expect(cardImage(name)?.naturalWidth).toBe(width))
    }
    await expectState(['하나', '둘', '셋'])
    // li의 key가 상품 ID이므로 같은 DOM이 유지되면 ID도 유지된 것임
    const [firstCard, secondCard, thirdCard] = cards()

    let form = await openForm('둘')
    await fill(form, '상품명', '취소할 이름')
    await userEvent.click(form.getByRole('button', { name: '상품 이미지 제거' }))
    await userEvent.click(form.getByRole('button', { name: '취소' }))
    await expectState(['하나', '둘', '셋'])
    await expect(cardImage('둘')?.naturalWidth).toBe(42)

    form = await openForm('둘')
    await fill(form, '상품명', '둘 수정')
    await upload(form, '이미지 선택 / 등록', await createImageFile('new.png', 52))
    await userEvent.click(form.getByRole('button', { name: '상품 상세정보 캡처 제거' }))
    await submit(form)
    await expectState(['하나', '둘 수정', '셋'])
    await waitFor(() => expect(cardImage('둘 수정')?.naturalWidth).toBe(52))
    await expect(cards()).toEqual([firstCard, secondCard, thirdCard])

    await deleteProduct('하나', '취소')
    await expectState(['하나', '둘 수정', '셋'])
    await deleteProduct('하나')
    await expectState(['둘 수정', '셋'])
    await expect(cards()).toEqual([secondCard, thirdCard])

    form = await openForm()
    await expect(form.queryByRole('img')).not.toBeInTheDocument()
    await fill(form, '상품명', '넷')
    await fill(form, '가격', '0')
    await submit(form)
    await expectState(['둘 수정', '셋', '넷'])

    form = await openForm('넷')
    await expect(form.queryByRole('img')).not.toBeInTheDocument()
    await fill(form, '가격', '4000')
    await submit(form)
    await expectState(['둘 수정', '셋', '넷'])
    await expect(canvas.getByText('4,000원')).toBeInTheDocument()

    form = await openForm('셋')
    const detail = capture(form, '상품 상세정보 캡처').getByRole<HTMLImageElement>('img')
    await waitFor(() => expect(detail.naturalWidth).toBe(43))
    await expect(capture(form, '리뷰 캡처').queryByRole('img')).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await expectState(['둘 수정', '셋', '넷'])
    await expect(cardImage('셋')?.naturalWidth).toBe(43)

    for (const name of ['셋', '넷', '둘 수정']) await deleteProduct(name)
    await expectState([])

    form = await openForm()
    await fill(form, '상품명', '다시 추가')
    await fill(form, '가격', '1000')
    await submit(form)
    await expectState(['다시 추가'])
  },
}

export const SwitchComparison: Story = {
  render: () => (
    <>
      <nav aria-label="비교 페이지 전환">
        {mockComparisons.map(({ id }) => (
          <Link key={id} className="mr-4 underline" to={`/comparisons/edit?comparisonId=${id}`}>
            {id}번 비교
          </Link>
        ))}
      </nav>
      <ComparisonEditPage />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const budgets: Record<string, string> = { '1': '120,000원', '2': '150,000원', '3': '' }

    for (const { id, title } of [...mockComparisons, ...mockComparisons.slice(0, 1)]) {
      await userEvent.click(canvas.getByRole('link', { name: `${id}번 비교` }))
      await expect(canvas.getByRole('textbox', { name: '비교 제목' })).toHaveValue(title)
      await expect(canvas.getByRole('textbox', { name: '예산' })).toHaveValue(budgets[id])
      const form = canvas.getByRole('form', { name: '구매 조건' })
      await expect(form).toHaveAttribute('data-dirty', 'false')
      await expect(canvas.getByRole('status').textContent).toBe('변경 사항 없음')

      await userEvent.type(canvas.getByRole('textbox', { name: '비교 제목' }), ' 미저장')
      await expect(form).toHaveAttribute('data-dirty', 'true')
      await expect(canvas.getByRole('status').textContent).toBe('저장되지 않은 변경 사항')
    }
  },
}
