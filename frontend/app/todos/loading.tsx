import Link from 'next/link'

export default function LoadingPage() {
  return (
    <div className="min-h-screen bg-surface flex justify-center px-4 py-[52px]">
      <div className="w-full max-w-[560px]">
        <header className="text-center mb-9">
          <Link href="/">
            <button className="text-[2.4rem] font-extrabold text-primary tracking-[-1.5px] cursor-pointer animate-pulse">
              Todo
            </button>
          </Link>
          <p className="mt-1.5 text-[0.88rem] text-muted">
            로딩 중...
          </p>
        </header>

        {/* WeekView Skeleton */}
        <div className="bg-white border-[1.5px] border-border rounded-xl px-4 py-3.5 mb-3.5 animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-3" />
          <div className="grid grid-cols-7 gap-1">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-[10px]" />
            ))}
          </div>
        </div>

        {/* TodoInput Skeleton */}
        <div className="mb-7 flex gap-2 animate-pulse">
          <div className="flex-1 h-12 bg-gray-200 rounded-xl" />
          <div className="w-16 h-12 bg-gray-200 rounded-xl" />
        </div>

        {/* TodoList Skeleton */}
        <div className="space-y-2.5">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-20 bg-white border-[1.5px] border-border rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

