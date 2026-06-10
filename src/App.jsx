import { useState, useEffect } from 'react'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import WeekView, { getToday, getWeekMonday } from './components/WeekView'

const STORAGE_KEY = 'todo-app-data'

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw)[key] ?? fallback : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [todos,        setTodos]        = useState(() => load('todos',        []))
  const [nextId,       setNextId]       = useState(() => load('nextId',       1))
  const [selectedDate, setSelectedDate] = useState(() => load('selectedDate', getToday()))
  const [weekMonday,   setWeekMonday]   = useState(() => load('weekMonday',   getWeekMonday(getToday())))
  const [filter,       setFilter]       = useState('all')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos, nextId, selectedDate, weekMonday }))
  }, [todos, nextId, selectedDate, weekMonday])

  function addTodo(text) {
    setTodos(prev => [...prev, { id: nextId, text, completed: false, date: selectedDate }])
    setNextId(prev => prev + 1)
  }

  function toggleComplete(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function editTodo(id, newText) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text: newText } : t))
  }

  function goToToday() {
    setSelectedDate(getToday())
    setWeekMonday(getWeekMonday(getToday()))
  }

  const dateTodos = todos.filter(t => t.date === selectedDate)

  return (
    <div className="min-h-screen bg-surface flex justify-center px-4 py-[52px] text-foreground font-sans">
      <div className="w-full max-w-[560px]">
        <header className="text-center mb-9">
          <button
            className="text-[2.4rem] font-extrabold text-primary tracking-[-1.5px] cursor-pointer"
            onClick={goToToday}>
            Todo
          </button>
          <p className="mt-1.5 text-[0.88rem] text-muted">
            오늘 할 일을 관리하세요
          </p>
        </header>

        <WeekView
          todos={todos}
          selectedDate={selectedDate}
          weekMonday={weekMonday}
          onDateSelect={setSelectedDate}
          onWeekChange={setWeekMonday}
        />
        <TodoInput onAdd={addTodo} />
        <TodoList
          todos={dateTodos}
          selectedDate={selectedDate}
          filter={filter}
          onFilterChange={setFilter}
          onToggle={toggleComplete}
          onDelete={deleteTodo}
          onEdit={editTodo}
        />
      </div>
    </div>
  )
}
