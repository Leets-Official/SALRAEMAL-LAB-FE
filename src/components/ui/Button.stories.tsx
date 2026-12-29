import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'

import { Button } from './Button'

// 호출부에서 지정하는 예시 디자인이며 공통 Button의 기본 스타일이 아닙니다.
const exampleClassName =
  'min-h-11 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50'

const meta = {
  title: 'Common/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: '상품 추가', onClick: fn(), className: exampleClassName },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '네이티브 button 속성과 ref를 지원합니다. 기본 type은 button이며 loading 중에는 비활성화됩니다. 현재는 공통 동작과 기본 로딩 표시·레이아웃 구조를 제공하고, 디자인은 className으로 지정합니다. Storybook의 스타일은 동작 확인용 임시 예제입니다. 디자인 시스템 확정 후 공통 디자인을 variant·size로 제공하고, 호출부는 옵션을 선택합니다. className은 화면별 너비 등 추가 조정용으로 유지합니다. 디자인을 지정할 때 키보드 포커스 표시도 유지해야 합니다.',
      },
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: '상품 추가' })
    button.focus()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
}

export const Unstyled: Story = { args: { className: undefined } }

export const CustomDesign: Story = {
  args: {
    children: '비교 시작',
    className:
      'rounded-full bg-indigo-700 px-6 py-3 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:opacity-50',
  },
}

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: '상품 추가' })
    await expect(button).toBeDisabled()
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const Loading: Story = {
  args: { loading: true, children: '등록' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: '등록' })
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toBeDisabled()
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const LongText: Story = {
  args: {
    children: '선택한 상품들을 비교 목록에 추가하고 비교를 시작하기',
    className: `${exampleClassName} max-w-64`,
  },
}

export const IconOnly: Story = {
  args: { 'aria-label': '상품 추가', children: <span aria-hidden="true">＋</span> },
}

function LoadingExample() {
  const [loading, setLoading] = useState(false)
  const [requests, setRequests] = useState(0)
  return (
    <div className="flex flex-col items-start gap-4">
      <Button
        className={exampleClassName}
        loading={loading}
        onClick={() => {
          setRequests((count) => count + 1)
          setLoading(true)
        }}
      >
        비교 목록에 상품 등록
      </Button>
      <p role="status">저장 요청: {requests}회</p>
      <Button className={exampleClassName} onClick={() => setLoading(false)}>
        저장 완료 시뮬레이션
      </Button>
    </div>
  )
}

export const LoadingTransition: Story = {
  render: () => <LoadingExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: '비교 목록에 상품 등록' })
    const width = button.getBoundingClientRect().width
    await userEvent.click(button)
    await expect(button).toBeDisabled()
    await expect(button).toHaveAccessibleName('비교 목록에 상품 등록')
    await expect(button.getBoundingClientRect().width).toBe(width)
    await userEvent.click(button)
    await expect(canvas.getByRole('status')).toHaveTextContent('저장 요청: 1회')
    await userEvent.click(canvas.getByRole('button', { name: '저장 완료 시뮬레이션' }))
    await expect(button).toBeEnabled()
  },
}

function FormExample() {
  const [submissions, setSubmissions] = useState(0)
  const buttonRef = useRef<HTMLButtonElement>(null)
  return (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmissions((count) => count + 1)
      }}
    >
      <Button className={exampleClassName} onClick={() => buttonRef.current?.focus()}>
        제출 버튼으로 이동
      </Button>
      <Button className={exampleClassName} ref={buttonRef} type="submit">
        제출
      </Button>
      <p role="status">제출: {submissions}회</p>
    </form>
  )
}

export const FormAndRef: Story = {
  render: () => <FormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: '제출 버튼으로 이동' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('제출: 0회')
    await expect(canvas.getByRole('button', { name: '제출' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('status')).toHaveTextContent('제출: 1회')
  },
}
