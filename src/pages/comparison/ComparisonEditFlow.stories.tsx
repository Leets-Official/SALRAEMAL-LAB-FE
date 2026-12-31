import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, userEvent, within } from 'storybook/test'
import ComparisonDetailPage from './ComparisonDetailPage'
import ComparisonEditPage from './ComparisonEditPage'
import ComparisonListPage from './ComparisonListPage'

const CLEAN = '변경 사항 없음'
const DIRTY = '저장되지 않은 변경 사항'

// 앱 라우터는 브라우저 주소를 변경하므로 비교 페이지 경로만 메모리 라우터로 구성함
function ComparisonFlow() {
  const [router] = useState(() =>
    createMemoryRouter(
      [
        { path: '/comparisons', Component: ComparisonListPage },
        { path: '/comparisons/edit', Component: ComparisonEditPage },
        { path: '/comparisons/:comparisonId', Component: ComparisonDetailPage },
      ],
      { initialEntries: ['/comparisons'] },
    ),
  )
  return <RouterProvider router={router} />
}

const meta = {
  title: 'Pages/ComparisonEditFlow',
  component: ComparisonFlow,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ComparisonFlow>

export default meta
type Story = StoryObj<typeof meta>

export const ListToEditAndBack: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const clickLink = async (name: string) => {
      await userEvent.click(await canvas.findByRole('link', { name }))
    }
    const expectEditPage = async (heading: string, values: string[]) => {
      await canvas.findByRole('heading', { level: 1, name: heading })
      const inputs = canvas.getAllByRole<HTMLInputElement>('textbox')
      await expect(inputs.map(({ value }) => value)).toEqual(values)
      await expect(canvas.getByRole('status').textContent).toBe(CLEAN)
      await expect(canvas.getByRole('button', { name: '발행하기' })).toBeDisabled()
    }
    const editTitleAndReturn = async () => {
      await userEvent.type(canvas.getByRole('textbox', { name: '비교 제목' }), ' 미저장')
      await expect(canvas.getByRole('status').textContent).toBe(DIRTY)
      // 상단 공통 링크와 이름이 같아 본문 영역으로 한정함
      await userEvent.click(
        within(canvas.getByRole('main')).getByRole('link', { name: '내 비교 페이지' }),
      )
      await canvas.findByRole('heading', { level: 1, name: '내 비교 페이지' })
      const cards = canvas.getAllByRole('article')
      await expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
        '새 운동화 비교',
        '겨울 아우터 비교',
        '출근 가방 비교',
      ])
    }
    const shoes = ['새 운동화 비교', '120,000원', '러닝 / 출퇴근', '스포티 · 심플']

    await clickLink('새 운동화 비교 편집')
    await expectEditPage('비교 페이지 편집', shoes)
    await editTitleAndReturn()

    await clickLink('겨울 아우터 비교 상세 보기')
    await clickLink('비교 페이지 편집')
    await expectEditPage('비교 페이지 편집', [
      '겨울 아우터 비교',
      '150,000원',
      '일상 / 통학',
      '미니멀 · 캐주얼',
    ])
    await editTitleAndReturn()

    await clickLink('새 비교 페이지')
    await expectEditPage('새 비교 페이지 만들기', ['', '', '', ''])
    await editTitleAndReturn()

    await clickLink('새 운동화 비교 편집')
    await expectEditPage('비교 페이지 편집', shoes)
  },
}
