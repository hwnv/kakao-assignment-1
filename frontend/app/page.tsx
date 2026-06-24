import { fetchTodos } from '@/app/actions'
import { getToday, getWeekMonday } from '@/app/lib/utils'
import TodosPageClient from '@/app/components/TodosPageClient'

export default async function Home() {
  const todos = await fetchTodos()
  const selectedDate = getToday()
  const weekMonday = getWeekMonday(selectedDate)

  return (
    <div className="min-h-screen bg-surface flex justify-center px-4 py-[52px] text-foreground font-sans">
      <div className="w-full max-w-[560px]">
        <header className="text-center mb-9">
          <h1 className="text-[2.4rem] font-extrabold text-primary tracking-[-1.5px] cursor-pointer">
            Todo
          </h1>
          <p className="mt-1.5 text-[0.88rem] text-muted">
            오늘 할 일을 관리하세요
          </p>
        </header>

        <TodosPageClient
          initialTodos={todos}
          initialSelectedDate={selectedDate}
          initialWeekMonday={weekMonday}
        />
      </div>
    </div>
  )
}

