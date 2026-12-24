import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요</h1>
      <Link className="underline" to="/">
        처음으로 돌아가기
      </Link>
    </main>
  )
}
