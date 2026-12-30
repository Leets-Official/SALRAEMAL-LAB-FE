import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'

import type { LoginState } from '@/features/auth/components/LoginPanel'

import LoginPage from './LoginPage'

const meta = {
  title: 'Pages/Login',
  component: LoginPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'S01 PC·모바일 와이어프레임입니다. 디자인 시스템 적용 전 임시 스타일이며 서비스 예시 영역은 원본 와이어프레임의 자리표시자입니다. 실제 앱은 Unavailable 상태입니다. onLogin은 제공자 선택 이벤트만 전달하며 OAuth 진입·콜백·세션 저장은 포함하지 않습니다. 오류 문구는 서버 원문을 표시하지 않고 정해진 문구를 사용합니다. Pending 상태와 해제 시점은 인증 흐름이 관리합니다.',
      },
    },
  },
  args: { state: { status: 'idle' }, onLogin: fn() },
} satisfies Meta<typeof LoginPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const kakao = canvas.getByRole('button', { name: '카카오로 로그인' })
    const google = canvas.getByRole('button', { name: 'Google로 로그인' })
    await userEvent.click(kakao)
    await expect(args.onLogin).toHaveBeenLastCalledWith('kakao')
    await userEvent.tab()
    await expect(google).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onLogin).toHaveBeenLastCalledWith('google')
  },
}

export const KakaoPending: Story = {
  args: { state: { status: 'pending', provider: 'kakao' }, onLogin: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const kakao = canvas.getByRole('button', { name: '카카오로 로그인' })
    const google = canvas.getByRole('button', { name: 'Google로 로그인' })
    await expect(kakao).toBeDisabled()
    await expect(google).toBeDisabled()
    await expect(kakao).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(kakao)
    await userEvent.click(google)
    await expect(args.onLogin).not.toHaveBeenCalled()
    await expect(canvas.getByRole('status')).toHaveTextContent('카카오 로그인으로 이동')
  },
}

export const GooglePending: Story = {
  args: { state: { status: 'pending', provider: 'google' } },
}

function RetryExample() {
  const [state, setState] = useState<LoginState>({ status: 'error' })
  return (
    <LoginPage state={state} onLogin={(provider) => setState({ status: 'pending', provider })} />
  )
}

export const ErrorAndRetry: Story = {
  render: () => <RetryExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const google = canvas.getByRole('button', { name: 'Google로 로그인' })
    const alert = canvas.getByRole('alert')
    await expect(google).toHaveAccessibleDescription(alert.textContent ?? '')
    await userEvent.click(google)
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument()
    await expect(canvas.getByRole('status')).toHaveTextContent('Google 로그인으로 이동')
    await expect(google).toBeDisabled()
  },
}

export const Error: Story = { args: { state: { status: 'error' } } }

export const Cancelled: Story = {
  args: { state: { status: 'cancelled' }, onLogin: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('status')).toHaveTextContent('로그인이 취소됐어요.')
    await userEvent.click(canvas.getByRole('button', { name: '카카오로 로그인' }))
    await expect(args.onLogin).toHaveBeenCalledWith('kakao')
  },
}

export const SessionExpired: Story = { args: { state: { status: 'expired' } } }

export const Unavailable: Story = {
  args: { state: { status: 'unavailable' }, onLogin: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled()
    await expect(canvas.getByRole('status')).toHaveTextContent('로그인을 준비하고 있어요.')
  },
}
