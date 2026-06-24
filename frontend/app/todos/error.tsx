'use client'

import Link from 'next/link'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-surface flex justify-center px-4 py-[52px]">
      <div className="w-full max-w-[560px] text-center">
        <header className="mb-9">
          <Link href="/">
            <button className="text-[2.4rem] font-extrabold text-primary tracking-[-1.5px] cursor-pointer hover:opacity-80 transition-opacity">
              Todo
            </button>
          </Link>
          <p className="mt-1.5 text-[0.88rem] text-muted">
            오류가 발생했습니다
          </p>
        </header>

        <div className="bg-danger-light p-8 rounded-lg border-[1.5px] border-danger">
          <p className="text-foreground font-semibold mb-4">
            {error.message || '알 수 없는 오류가 발생했습니다.'}
          </p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={reset}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors font-medium cursor-pointer"
            >
              다시 시도
            </button>
            <Link href="/todos" className="px-6 py-2 bg-gray-300 text-foreground rounded-lg hover:bg-gray-400 transition-colors font-medium">
              목록으로
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

