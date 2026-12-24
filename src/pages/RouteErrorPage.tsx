export default function RouteErrorPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">화면을 불러오지 못했어요</h1>
      <p>잠시 후 다시 시도해 주세요.</p>
      <a className="underline" href="/">
        처음으로 돌아가기
      </a>
    </main>
  )
}
