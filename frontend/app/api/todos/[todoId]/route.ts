import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000'

/**
 * PUT /api/todos/[todoId]
 * Todo 수정
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { todoId: string } }
) {
  try {
    const { todoId } = await params
    const body = await request.json()

    const response = await fetch(`${BACKEND_URL}/todos/${todoId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to update todo' },
        { status: response.status }
      )
    }

    const todo = await response.json()
    return NextResponse.json(todo)
  } catch (error) {
    console.error('Error updating todo:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/todos/[todoId]
 * Todo 삭제
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { todoId: string } }
) {
  try {
    const { todoId } = await params

    const response = await fetch(`${BACKEND_URL}/todos/${todoId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to delete todo' },
        { status: response.status }
      )
    }

    return NextResponse.json(null, { status: 204 })
  } catch (error) {
    console.error('Error deleting todo:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
