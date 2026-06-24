'use client'

import { useState } from 'react'
import { Todo } from '@/app/lib/types'
import TodoItem from './TodoItem'
import { getToday } from '@/app/lib/utils'

const FILTER_TABS = [
  { key: 'all', label: '전체' },
  { key: 'active', label: '진행 중' },
  { key: 'completed', label: '완료' },
] as const

type FilterKey = typeof FILTER_TABS[number]['key']

interface TodoListProps {
  todos: Todo[]
  selectedDate: string
  onToggle: (id: number) => void
  onDelete: (id: number) => void
  onEdit?: (id: number, text: string) => void
  onRefresh?: () => void
}

export default function TodoList({
  todos,
  selectedDate,
  onToggle,
  onDelete,
  onEdit,
  onRefresh,
}: TodoListProps) {
  const [filter, setFilter] = useState<FilterKey>('all')

  const total = todos.length
  const completed = todos.filter(t => t.completed).length

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  return (
    <section>
      {total > 0 && (
        <div className="flex items-center gap-2.5 mb-3.5 text-[0.85rem] text-muted">
          전체{' '}
          <span className="inline-block px-2.5 py-0.5 bg-primary-light text-primary rounded-full font-bold text-[0.82rem]">
            {total}
          </span>
          완료{' '}
          <span className="inline-block px-2.5 py-0.5 bg-primary-light text-primary rounded-full font-bold text-[0.82rem]">
            {completed}
          </span>
        </div>
      )}

      <div className="flex bg-primary-light rounded-[10px] p-1 mb-4">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`flex-1 py-2 px-3 text-[0.88rem] font-medium rounded-[7px] transition-all cursor-pointer ${
              filter === tab.key
                ? 'bg-white text-primary font-semibold shadow-[0_1px_6px_rgba(103,43,224,0.13)]'
                : 'text-muted hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-2.5">
        {filtered.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
      </ul>

      {filtered.length === 0 && (
        <p className="text-center text-muted text-[0.9rem] pt-11 pb-5">
          {filter === 'active'
            ? '진행 중인 할 일이 없어요.'
            : filter === 'completed'
              ? '완료된 할 일이 없어요.'
              : selectedDate === getToday()
                ? '오늘 할 일이 없어요. 추가해보세요!'
                : '이 날짜의 할 일이 없어요.'}
        </p>
      )}
    </section>
  )
}
