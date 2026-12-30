import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import ComparisonListPage from './ComparisonListPage'

const SHOES = '새 운동화 비교'
const OUTER = '겨울 아우터 비교'
const BAG = '출근 가방 비교'

const meta = {
  title: 'Pages/ComparisonList',
  component: ComparisonListPage,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ComparisonListPage>

export default meta
type Story = StoryObj<typeof meta>

function setup(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  const body = within(canvasElement.ownerDocument.body)

  const deleteButton = (title: string) => canvas.getByRole('button', { name: `${title} 삭제` })

  const openDialog = async (title: string) => {
    await userEvent.click(deleteButton(title))
    const dialog = await body.findByRole('dialog', { name: '페이지 삭제 확인' })
    const cancel = within(dialog).getByRole('button', { name: '취소' })
    await waitFor(() => expect(cancel).toHaveFocus())
    return { cancel, confirm: within(dialog).getByRole('button', { name: '삭제' }) }
  }

  const expectClosedWithFocus = async (getTarget: () => HTMLElement) => {
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(getTarget()).toHaveFocus())
  }

  const deleteComparison = async (title: string) => {
    const { confirm } = await openDialog(title)
    await userEvent.click(confirm)
    await expectClosedWithFocus(() => canvas.getByRole('heading', { name: '내 비교 페이지' }))
  }

  const expectTitles = async (...titles: string[]) => {
    const cards = canvas.queryAllByRole('article')
    await expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual(titles)
  }

  const filterButton = (name: string) => canvas.getByRole('button', { name })

  return {
    canvas,
    deleteButton,
    openDialog,
    expectClosedWithFocus,
    deleteComparison,
    expectTitles,
    filterButton,
  }
}

export const Default: Story = {}

export const FiltersByStatus: Story = {
  play: async ({ canvasElement }) => {
    const { expectTitles, filterButton } = setup(canvasElement)

    await expectTitles(SHOES, OUTER, BAG)
    await userEvent.click(filterButton('초안'))
    await expectTitles(SHOES)
    await userEvent.click(filterButton('발행'))
    await expectTitles(OUTER, BAG)
    await userEvent.click(filterButton('전체'))
    await expectTitles(SHOES, OUTER, BAG)
  },
}

export const CancelKeepsList: Story = {
  play: async ({ canvasElement }) => {
    const { deleteButton, openDialog, expectClosedWithFocus, deleteComparison, expectTitles } =
      setup(canvasElement)

    const { cancel } = await openDialog(SHOES)
    await userEvent.click(cancel)
    await expectClosedWithFocus(() => deleteButton(SHOES))

    await openDialog(OUTER)
    await userEvent.keyboard('{Escape}')
    await expectClosedWithFocus(() => deleteButton(OUTER))

    await openDialog(BAG)
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]')
    if (!(overlay instanceof HTMLElement)) throw new Error('Dialog overlay가 없습니다.')
    await userEvent.click(overlay)
    await expectClosedWithFocus(() => deleteButton(BAG))
    await expectTitles(SHOES, OUTER, BAG)

    await deleteComparison(OUTER)
    await expectTitles(SHOES, BAG)
  },
}

export const ConsecutiveDelete: Story = {
  play: async ({ canvasElement }) => {
    const { canvas, deleteComparison, expectTitles } = setup(canvasElement)

    await deleteComparison(SHOES)
    await expectTitles(OUTER, BAG)
    await deleteComparison(BAG)
    await expectTitles(OUTER)
    await deleteComparison(OUTER)
    await expectTitles()
    await expect(canvas.getByText('아직 만든 비교 페이지가 없어요')).toBeInTheDocument()
    await expect(canvas.getByRole('link', { name: '새 비교 페이지 만들기' })).toHaveAttribute(
      'href',
      '/comparisons/edit',
    )
  },
}

export const RapidConfirmDeletesOnce: Story = {
  play: async ({ canvasElement }) => {
    const { openDialog, expectClosedWithFocus, deleteComparison, expectTitles, canvas } =
      setup(canvasElement)

    const { confirm } = await openDialog(OUTER)
    // 리렌더링 전에 연속으로 발생하는 클릭을 재현함
    confirm.click()
    confirm.click()
    confirm.click()
    await expectClosedWithFocus(() => canvas.getByRole('heading', { name: '내 비교 페이지' }))
    await expectTitles(SHOES, BAG)

    await deleteComparison(BAG)
    await expectTitles(SHOES)
  },
}

export const DeleteLastDraft: Story = {
  play: async ({ canvasElement }) => {
    const { canvas, deleteComparison, expectTitles, filterButton } = setup(canvasElement)

    await userEvent.click(filterButton('초안'))
    await deleteComparison(SHOES)
    await expect(canvas.getByText('초안 상태의 비교 페이지가 없어요.')).toBeInTheDocument()
    await expect(canvas.queryByText('아직 만든 비교 페이지가 없어요')).not.toBeInTheDocument()
    await expect(filterButton('초안')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(filterButton('전체'))
    await expectTitles(OUTER, BAG)
  },
}

export const DeleteLastPublished: Story = {
  play: async ({ canvasElement }) => {
    const { canvas, deleteComparison, expectTitles, filterButton } = setup(canvasElement)

    await userEvent.click(filterButton('발행'))
    await deleteComparison(OUTER)
    await expectTitles(BAG)
    await deleteComparison(BAG)
    await expect(canvas.getByText('발행된 비교 페이지가 없어요.')).toBeInTheDocument()
    await expect(canvas.queryByText('아직 만든 비교 페이지가 없어요')).not.toBeInTheDocument()
    await expect(filterButton('발행')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(filterButton('전체'))
    await expectTitles(SHOES)
  },
}

export const DeleteKeepsScroll: Story = {
  decorators: [
    (Story) => (
      <div className="pb-[200vh]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const { deleteComparison } = setup(canvasElement)
    const view = canvasElement.ownerDocument.defaultView
    if (!view) throw new Error('window가 없습니다.')

    view.scrollTo(0, 100)
    await deleteComparison(OUTER)
    await expect(view.scrollY).toBe(100)
    view.scrollTo(0, 0)
  },
}
