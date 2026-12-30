import { useId } from 'react'

import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export type LoginProvider = 'kakao' | 'google'
export type LoginState =
  | { status: 'idle' | 'unavailable' | 'error' | 'cancelled' | 'expired' }
  | { status: 'pending'; provider: LoginProvider }

export type LoginPanelProps = {
  state?: LoginState
  onLogin?: (provider: LoginProvider) => void
}

const providers = [
  { id: 'kakao', label: '카카오로 로그인' },
  { id: 'google', label: 'Google로 로그인' },
] as const

// 인증 요청·콜백·세션은 API 계약 확정 후 상위 인증 흐름에서 연결합니다.
export function LoginPanel({ state = { status: 'unavailable' }, onLogin }: LoginPanelProps) {
  const titleId = useId()
  const messageId = useId()
  const unavailable = state.status === 'unavailable' || !onLogin
  const pending = !unavailable && state.status === 'pending'
  const message = unavailable
    ? '로그인을 준비하고 있어요. 잠시 후 다시 방문해 주세요.'
    : state.status === 'pending'
      ? `${state.provider === 'kakao' ? '카카오' : 'Google'} 로그인으로 이동하고 있어요.`
      : state.status === 'error'
        ? '로그인하지 못했어요. 아래 로그인 버튼을 눌러 다시 시도해 주세요.'
        : state.status === 'cancelled'
          ? '로그인이 취소됐어요. 원하는 방법으로 다시 로그인해 주세요.'
          : state.status === 'expired'
            ? '로그인 시간이 만료됐어요. 다시 로그인해 주세요.'
            : ''

  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 lg:rounded-md lg:border lg:border-[#b7c0cb] lg:bg-white lg:p-4"
    >
      <h2 id={titleId} className="text-lg font-bold lg:text-[15px]">
        간편 로그인
      </h2>
      <p className="mt-7 hidden text-sm text-[#56606d] lg:block">
        로그인하고 비교 페이지를 만들어 보세요.
      </p>
      <div className="mt-5 flex flex-col gap-3.5 lg:mt-8">
        {providers.map(({ id, label }) => (
          <Button
            key={id}
            loading={pending && state.status === 'pending' && state.provider === id}
            disabled={unavailable || pending}
            aria-describedby={message ? messageId : undefined}
            onClick={() => {
              if (!unavailable && !pending) onLogin?.(id)
            }}
            className={cn(
              'min-h-13 w-full rounded-[5px] px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#20252d] disabled:cursor-not-allowed disabled:opacity-60 lg:min-h-12',
              id === 'kakao'
                ? 'bg-[#20252d] text-white'
                : 'border border-[#b7c0cb] bg-white text-[#20252d]',
            )}
          >
            {label}
          </Button>
        ))}
      </div>
      <p
        id={messageId}
        role={!unavailable && state.status === 'error' ? 'alert' : 'status'}
        aria-atomic="true"
        className="mt-7 min-h-10 text-center text-[13px] leading-relaxed text-[#56606d] lg:mt-5 lg:text-left lg:text-xs"
      >
        {message}
      </p>
    </section>
  )
}
