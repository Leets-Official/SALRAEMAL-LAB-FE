import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId, useRef, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Button } from './Button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './Dialog'

// 디자인 시스템 확정 전, 호출부에서 지정하는 동작 확인용 스타일입니다.
const buttonClassName =
  'rounded border border-slate-400 bg-white px-4 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50'
const contentClassName = 'w-lg rounded-lg bg-white p-6 text-slate-900 shadow-xl'
const overlayClassName = 'bg-black/40'
const inputClassName =
  'w-full min-w-0 rounded border border-slate-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-700'

const meta = {
  title: 'Common/Dialog',
  component: DialogContent,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Dialog / Trigger / Content / Title / Description / Close를 조합합니다. Content는 Portal·배경·화면 안에서 스크롤 가능한 위치만 제공합니다. 디자인은 className과 overlayClassName으로 지정합니다. 고정 헤더·푸터가 필요하면 Content에 flex flex-col overflow-hidden을 지정하고 본문만 DialogBody로 감싸세요. 패딩은 헤더와 본문 각각에 지정하며 sticky 헤더와 전체 스크롤을 중첩하지 않습니다. Title과 이름 있는 닫기 버튼을 포함하세요. Description을 생략할 때는 Content에 aria-describedby={undefined}를 지정합니다. 기본적으로 Escape·바깥 클릭으로 닫히며, 저장 중 닫기 제한이나 미저장 확인은 호출부의 open/onOpenChange 및 이벤트 핸들러에서 결정합니다. 비동기 저장 버튼을 DialogClose로 감싸지 말고 성공 후 open을 변경하세요. 파괴적 작업의 확인은 별도 AlertDialog가 적합합니다. 이 예제는 API 연결 없이 상태 전환을 검증합니다.',
      },
    },
  },
} satisfies Meta<typeof DialogContent>

export default meta
type Story = StoryObj<typeof meta>

function BasicExample() {
  const inputId = useId()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={buttonClassName}>상품 입력 열기</Button>
      </DialogTrigger>
      <DialogContent className={contentClassName} overlayClassName={overlayClassName}>
        <DialogTitle className="text-xl font-bold">상품 입력</DialogTitle>
        <DialogDescription className="mt-2">상품 정보를 확인하고 입력해 주세요.</DialogDescription>
        <div className="my-4 flex flex-col gap-2">
          <label htmlFor={inputId}>상품명</label>
          <input id={inputId} className={inputClassName} />
        </div>
        <DialogClose asChild>
          <Button className={buttonClassName}>닫기</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

export const Default: Story = {
  render: () => <BasicExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: '상품 입력 열기' })
    await userEvent.click(trigger)
    const dialog = await body.findByRole('dialog', { name: '상품 입력' })
    await expect(dialog).toHaveAccessibleDescription('상품 정보를 확인하고 입력해 주세요.')
    const input = within(dialog).getByRole('textbox', { name: '상품명' })
    const close = within(dialog).getByRole('button', { name: '닫기' })
    await waitFor(() => expect(input).toHaveFocus())
    await userEvent.tab({ shift: true })
    await expect(close).toHaveFocus()
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(trigger)
    await body.findByRole('dialog', { name: '상품 입력' })
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]')
    if (!(overlay instanceof HTMLElement)) throw new Error('Dialog overlay가 없습니다.')
    await userEvent.click(overlay)
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const WithoutDescription: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={buttonClassName}>안내 열기</Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className={contentClassName}
        overlayClassName={overlayClassName}
      >
        <DialogTitle className="text-xl font-bold">안내</DialogTitle>
        <DialogClose asChild>
          <Button className={`${buttonClassName} mt-4`}>닫기</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '안내 열기' }))
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: '안내',
    })
    await expect(dialog).not.toHaveAttribute('aria-describedby')
  },
}

function LongExample() {
  const inputId = useId()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={buttonClassName}>긴 내용 열기</Button>
      </DialogTrigger>
      <DialogContent
        className={`${contentClassName} flex flex-col overflow-hidden p-0`}
        overlayClassName={overlayClassName}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 p-6">
          <DialogTitle className="text-xl font-bold">긴 내용</DialogTitle>
          <DialogClose asChild>
            <Button className={buttonClassName}>닫기</Button>
          </DialogClose>
        </div>
        <DialogBody className="px-6 pb-6 pt-1">
          <DialogDescription>
            긴 내용과 화면 아래쪽 입력에 접근할 수 있는지 확인하는 예제입니다.
          </DialogDescription>
          <div className="my-4 flex flex-col gap-4">
            {Array.from({ length: 20 }, (_, index) => (
              <p key={index}>
                항목 {index + 1}. 작은 화면에서도 내용을 스크롤하고 필요한 정보를 입력할 수
                있습니다.
              </p>
            ))}
            <label htmlFor={inputId}>추가 메모</label>
            <input id={inputId} className={inputClassName} />
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export const LongContent: Story = {
  render: () => <LongExample />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '긴 내용 열기' }))
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: '긴 내용',
    })
    const close = within(dialog).getByRole('button', { name: '닫기' })
    await waitFor(() => expect(close).toHaveFocus())
    const scrollBody = dialog.querySelector('[data-slot="dialog-body"]')
    if (!(scrollBody instanceof HTMLElement)) throw new Error('DialogBody가 없습니다.')
    const headerTop = close.getBoundingClientRect().top
    await expect(scrollBody.scrollHeight).toBeGreaterThan(scrollBody.clientHeight)
    await userEvent.tab()
    const input = within(dialog).getByRole('textbox', { name: '추가 메모' })
    await expect(input).toHaveFocus()
    await userEvent.keyboard('입력 확인')
    await expect(input).toHaveValue('입력 확인')
    await expect(scrollBody.scrollTop).toBeGreaterThan(0)
    await expect(close.getBoundingClientRect().top).toBe(headerTop)
    await expect(dialog.scrollTop).toBe(0)
    await expect(scrollBody.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      close.getBoundingClientRect().bottom,
    )
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth)
  },
}

function CustomFocusExample() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={buttonClassName}>설명부터 읽기</Button>
      </DialogTrigger>
      <DialogContent
        className={contentClassName}
        overlayClassName={overlayClassName}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          titleRef.current?.focus()
        }}
      >
        <DialogTitle ref={titleRef} tabIndex={-1} className="text-xl font-bold">
          입력 전 안내
        </DialogTitle>
        <DialogDescription className="my-4">
          호출부에서 제목으로 초기 포커스를 지정한 예제입니다.
        </DialogDescription>
        <DialogClose asChild>
          <Button className={buttonClassName}>확인</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

export const CustomInitialFocus: Story = {
  render: () => <CustomFocusExample />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '설명부터 읽기' }))
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: '입력 전 안내',
    })
    await waitFor(() =>
      expect(within(dialog).getByRole('heading', { name: '입력 전 안내' })).toHaveFocus(),
    )
    await userEvent.tab()
    await expect(within(dialog).getByRole('button', { name: '확인' })).toHaveFocus()
  },
}

function SaveExample() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'error'>('idle')
  const [savedName, setSavedName] = useState('')
  const [requests, setRequests] = useState(0)
  const inputId = useId()
  const errorId = useId()
  const saving = state === 'saving'
  return (
    <div className="flex flex-col gap-4">
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!saving) setOpen(nextOpen)
        }}
      >
        <DialogTrigger asChild>
          <Button className={buttonClassName}>저장 예제 열기</Button>
        </DialogTrigger>
        <DialogContent
          className={contentClassName}
          overlayClassName={overlayClassName}
          onEscapeKeyDown={(event) => {
            if (saving) event.preventDefault()
          }}
          onPointerDownOutside={(event) => {
            if (saving) event.preventDefault()
          }}
        >
          <DialogTitle className="text-xl font-bold">상품 정보 저장</DialogTitle>
          <DialogDescription className="my-4">
            저장 중에는 닫기를 제한하고 실패하면 입력을 유지하는 예제입니다.
          </DialogDescription>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (saving) return
              setState('saving')
              setRequests((count) => count + 1)
            }}
          >
            <label htmlFor={inputId}>상품명</label>
            <input
              id={inputId}
              required
              value={name}
              readOnly={saving}
              onChange={(event) => setName(event.target.value)}
              aria-describedby={state === 'error' ? errorId : undefined}
              className={inputClassName}
            />
            {state === 'error' && (
              <p id={errorId} role="alert">
                저장하지 못했어요. 입력을 확인하고 다시 시도해 주세요.
              </p>
            )}
            <p role="status">
              {saving ? '저장 중입니다. 완료될 때까지 닫을 수 없습니다.' : '입력할 수 있습니다.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={saving} className={buttonClassName}>
                저장
              </Button>
              <DialogClose asChild>
                <Button disabled={saving} className={buttonClassName}>
                  취소
                </Button>
              </DialogClose>
            </div>
          </form>
          {saving && (
            <div className="mt-6 flex flex-wrap gap-3" aria-label="예제용 저장 결과 제어">
              <Button className={buttonClassName} onClick={() => setState('error')}>
                실패 시뮬레이션
              </Button>
              <Button
                className={buttonClassName}
                onClick={() => {
                  setSavedName(name)
                  setState('idle')
                  setOpen(false)
                }}
              >
                성공 시뮬레이션
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <p>저장 요청: {requests}회</p>
      <p role="status">{savedName ? `${savedName} 저장 완료` : '저장 전'}</p>
    </div>
  )
}

export const SavingAndError: Story = {
  render: () => <SaveExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: '저장 예제 열기' })
    await userEvent.click(trigger)
    const dialog = await body.findByRole('dialog', { name: '상품 정보 저장' })
    const content = within(dialog)
    const input = content.getByRole('textbox', { name: '상품명' })
    await userEvent.type(input, '무선 헤드폰')
    await userEvent.click(content.getByRole('button', { name: '저장' }))
    await expect(content.getByRole('button', { name: '취소' })).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]')
    if (!(overlay instanceof HTMLElement)) throw new Error('Dialog overlay가 없습니다.')
    await userEvent.click(overlay)
    await expect(dialog).toBeInTheDocument()
    await expect(content.getByRole('button', { name: '저장' })).toBeDisabled()
    await expect(canvas.getByText('저장 요청: 1회')).toBeInTheDocument()
    await userEvent.click(content.getByRole('button', { name: '실패 시뮬레이션' }))
    await expect(content.getByRole('alert')).toBeInTheDocument()
    await expect(input).toHaveValue('무선 헤드폰')
    await expect(content.getByRole('button', { name: '취소' })).toBeEnabled()
    await userEvent.click(content.getByRole('button', { name: '저장' }))
    await userEvent.click(content.getByRole('button', { name: '성공 시뮬레이션' }))
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(canvas.getByRole('status')).toHaveTextContent('무선 헤드폰 저장 완료')
    await expect(canvas.getByText('저장 요청: 2회')).toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}
