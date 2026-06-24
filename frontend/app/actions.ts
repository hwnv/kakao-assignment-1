'use server'

import { Todo, TodoApi, TodoCreate, TodoUpdate } from './lib/types'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000'

// API 응답을 프론트엔드 타입으로 변환
function apiToTodo(apiTodo: TodoApi): Todo {
  return {
    id: apiTodo.id,
    date: apiTodo.date,
    text: apiTodo.content,
    completed: apiTodo.finished,
  }
}

export async function fetchTodos(): Promise<Todo[]> {
  try {
    const response = await fetch(`${BACKEND_URL}/todos`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch todos: ${response.statusText}`)
    }

    const todos: TodoApi[] = await response.json()
    return todos.map(apiToTodo)
  } catch (error) {
    console.error('Error fetching todos:', error)
    throw new Error('Failed to load todos')
  }
}

export async function fetchTodoById(id: number): Promise<Todo> {
  try {
    const response = await fetch(`${BACKEND_URL}/todos`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch todos: ${response.statusText}`)
    }

    const todos: TodoApi[] = await response.json()
    const todo = todos.find(t => t.id === id)

    if (!todo) {
      throw new Error('Todo not found')
    }

    return apiToTodo(todo)
  } catch (error) {
    console.error('Error fetching todo:', error)
    throw new Error('Failed to load todo')
  }
}

export async function createTodo(data: TodoCreate): Promise<Todo> {
  try {
    const response = await fetch(`${BACKEND_URL}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: data.date,
        content: data.content,
        finished: data.finished ?? false,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to create todo: ${response.statusText}`)
    }

    const todo: TodoApi = await response.json()
    return apiToTodo(todo)
  } catch (error) {
    console.error('Error creating todo:', error)
    throw new Error('Failed to create todo')
  }
}

export async function updateTodo(id: number, data: TodoUpdate): Promise<Todo> {
  try {
    const response = await fetch(`${BACKEND_URL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, content: data.content }),
    })

    if (!response.ok) {
      throw new Error(`Failed to update todo: ${response.statusText}`)
    }

    const todo: TodoApi = await response.json()
    return apiToTodo(todo)
  } catch (error) {
    console.error('Error updating todo:', error)
    throw new Error('Failed to update todo')
  }
}

export async function toggleTodo(id: number, todo: Todo): Promise<Todo> {
  try {
    const response = await fetch(`${BACKEND_URL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        content: todo.text,
        finished: !todo.completed,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to toggle todo: ${response.statusText}`)
    }

    const updated: TodoApi = await response.json()
    return apiToTodo(updated)
  } catch (error) {
    console.error('Error toggling todo:', error)
    throw new Error('Failed to toggle todo')
  }
}

export async function deleteTodo(id: number): Promise<void> {
  try {
    const response = await fetch(`${BACKEND_URL}/todos/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    })

    if (!response.ok) {
      throw new Error(`Failed to delete todo: ${response.statusText}`)
    }
  } catch (error) {
    console.error('Error deleting todo:', error)
    throw new Error('Failed to delete todo')
  }
}
