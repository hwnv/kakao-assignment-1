'use client'

import { useState, useTransition } from 'react'
import { Todo } from '@/app/lib/types'
import { getWeekMonday, getToday } from '@/app/lib/utils'
import WeekView from './WeekView'
import TodoInput from './TodoInput'
import TodoList from './TodoList'

interface TodosPageClientProps {
  initialTodos: Todo[]
  initialSelectedDate: string
  initialWeekMonday: string
}

export default function TodosPageClient({
  initialTodos,
  initialSelectedDate,
  initialWeekMonday,
}: TodosPageClientProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos)
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate)
  const [weekMonday, setWeekMonday] = useState(initialWeekMonday)
  const [isPending, startTransition] = useTransition()

  // 선택한 날짜의 todos만 필터링
  const dateTodos = todos.filter(t => t.date === selectedDate)

  // Todo 추가
  const handleAddTodo = () => {
    // 백엔드에서 새 데이터를 받기 위해 페이지를 새로고침
    window.location.reload()
  }

  // Todo 토글 (완료/미완료)
  const handleToggle = (id: number) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    startTransition(async () => {
      try {
        const response = await fetch(`/api/todos/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id,
            content: todo.text,
            finished: !todo.completed,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to toggle todo')
        }

        // 로컬 상태 업데이트
        setTodos(prev =>
          prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
        )
      } catch (error) {
        alert('상태 변경 실패: ' + (error instanceof Error ? error.message : '알 수 없는 오류'))
      }
    })
  }

  // Todo 삭제
  const handleDelete = (id: number) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  // Todo 수정
  const handleEdit = (id: number, newText: string) => {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, text: newText } : t))
    )
  }

  // 날짜 선택
  const handleDateSelect = (date: string) => {
    setSelectedDate(date)
  }

  // 주 변경
  const handleWeekChange = (date: string) => {
    setWeekMonday(date)
  }

  return (
    <>
      <WeekView
        todos={todos}
        selectedDate={selectedDate}
        weekMonday={weekMonday}
        onDateSelect={handleDateSelect}
        onWeekChange={handleWeekChange}
      />
      <TodoInput onAdded={handleAddTodo} />
      <TodoList
        todos={dateTodos}
        selectedDate={selectedDate}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    </>
  )
}

