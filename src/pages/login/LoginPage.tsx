import { useId } from 'react'

import { LoginPanel, type LoginPanelProps } from '@/features/auth/components/LoginPanel'

// S01 와이어프레임의 임시 스타일입니다. 디자인 시스템 확정 후 교체합니다.
export default function LoginPage(props: LoginPanelProps) {
  const introId = useId()
  const headingId = useId()

  return (
    <div className="min-h-dvh bg-white [overflow-wrap:anywhere] text-[#20252d]">
      <header className="flex min-h-14.5 items-center justify-between gap-4 border-b border-[#b7c0cb] px-5 py-3 lg:px-6">
        <span className="text-xl font-bold">살래말랩</span>
        <a
          href={`#${introId}`}
          className="hidden rounded text-xs text-[#56606d] focus-visible:outline-2 focus-visible:outline-offset-4 lg:block"
        >
          서비스 소개
        </a>
      </header>
      <main className="mx-auto grid max-w-[960px] gap-10 px-6 pt-10 pb-16 lg:grid-cols-[minmax(0,460px)_minmax(0,310px)] lg:items-start lg:gap-x-[50px] lg:px-[60px] lg:pt-14">
        <section id={introId} aria-labelledby={headingId} className="min-w-0">
          <h1 id={headingId} className="text-[35px] leading-[1.28] font-bold lg:text-[40px]">
            무엇을 살지<span className="block lg:inline"> 고민될 때</span>
          </h1>
          <p className="mt-8 text-[17px] leading-relaxed text-[#56606d] lg:mt-9 lg:text-xl">
            관심 상품을 한 곳에 모아 비교하고
            <br />
            나에게 맞는 선택을 확인하세요.
          </p>
          <div className="mt-8 flex min-h-[225px] items-center justify-center rounded border border-[#b7c0cb] bg-[#eef1f4] p-4 text-center text-xs text-[#56606d] lg:mt-16 lg:min-h-[280px]">
            서비스 사용 예시
          </div>
          <p className="mt-9 hidden text-[17px] font-bold lg:block">
            상품 수집 · 조건 비교 · AI 구매 판단
          </p>
        </section>
        <div className="min-w-0 lg:pt-[74px]">
          <LoginPanel {...props} />
        </div>
      </main>
    </div>
  )
}
