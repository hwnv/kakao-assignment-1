import { useState, useRef } from 'react'

export default function TodoInput({ onAdd }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef(null)

  function handleAdd() {
    const text = value.trim()
    if (!text) {
      setError(true)
      inputRef.current?.focus()
      return
    }
    onAdd(text)
    setValue('')
    setError(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleAdd()
  }

  function handleChange(e) {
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
          className={`flex-1 px-4 py-[13px] text-[0.95rem] text-foreground bg-white border-2 rounded-xl outline-none transition-colors ${
            error
              ? 'border-danger'
              : 'border-border focus:border-primary'
          }`}
        />
        <button
          onClick={handleAdd}
          className="px-[22px] py-[13px] text-[0.95rem] font-semibold text-white bg-primary rounded-xl hover:bg-primary-hover active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer"
        >
          추가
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
