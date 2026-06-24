'use client'

import { useState, useRef } from 'react'
import { useTransition } from 'react'
import { getToday } from '@/app/lib/utils'

interface TodoInputProps {
  onAdded?: () => void
}

export default function TodoInput({ onAdded }: TodoInputProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isPending, startTransition] = useTransition()

  const today = getToday()

  function handleAdd() {
    const text = value.trim()
    if (!text) {
      setError(true)
      inputRef.current?.focus()
      return
    }

    startTransition(async () => {
      try {
        const response = await fetch('/api/todos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: today,
            content: text,
            finished: false,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to create todo')
        }

        setValue('')
        setError(false)
        onAdded?.()
      } catch (error) {
        alert('추가 실패: ' + (error instanceof Error ? error.message : '알 수 없는 오류'))
      }
    })
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleAdd()
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value)
    if (e.target.value.trim()) setError(false)
  }

  return (
    <section className="mb-7">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="할 일을 입력하세요..."
          maxLength={100}
          autoComplete="off"
          disabled={isPending}
          className={`flex-1 px-4 py-[13px] text-[0.95rem] text-foreground bg-white border-2 rounded-xl outline-none transition-colors ${
            error
              ? 'border-danger'
              : 'border-border focus:border-primary'
          }`}
        />
        <button
          onClick={handleAdd}
          disabled={isPending}
          className="px-[22px] py-[13px] text-[0.95rem] font-semibold text-white bg-primary rounded-xl hover:bg-primary-hover active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? '추가 중...' : '추가'}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-[0.83rem] text-danger">
          할 일을 입력해주세요.
        </p>
      )}
    </section>
  )
}
