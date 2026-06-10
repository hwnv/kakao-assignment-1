import { useState, useRef, useEffect } from 'react'

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(todo.text)
  const editRef = useRef(null)

  useEffect(() => {
    if (editing) {
      editRef.current?.focus()
      editRef.current?.select()
    }
  }, [editing])

  function handleSave() {
    const newText = editValue.trim()
    if (!newText) {
      editRef.current?.focus()
      return
    }
    onEdit(todo.id, newText)
    setEditing(false)
  }

  function handleCancel() {
    setEditValue(todo.text)
    setEditing(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleSave()
    if (e.key === 'Escape') handleCancel()
  }

  return (
    <li
      className={`flex items-center gap-3 border-[1.5px] rounded-xl px-4 py-[14px] transition-all hover:shadow-[0_2px_14px_rgba(103,43,224,0.09)] hover:border-primary ${
        todo.completed
          ? 'bg-primary-light border-border'
          : 'bg-white border-border'
      }`}
    >
      {editing ? (
        <input
          ref={editRef}
          type="text"
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={100}
          className="flex-1 px-2.5 py-1.5 text-[0.95rem] text-foreground bg-white border-[1.5px] border-primary rounded-lg outline-none"
        />
      ) : (
        <span
          className={`flex-1 text-[0.95rem] leading-relaxed break-words ${
            todo.completed ? 'line-through text-muted' : 'text-foreground'
          }`}
        >
          {todo.text}
        </span>
      )}

      <div className="flex gap-1.5 shrink-0">
        {editing ? (
          <>
            <button
              onClick={handleSave}
              className="px-[11px] py-[5px] text-[0.8rem] font-medium bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors cursor-pointer"
            >
              저장
            </button>
            <button
              onClick={handleCancel}
              className="px-[11px] py-[5px] text-[0.8rem] font-medium bg-[#ededf0] text-muted rounded-lg hover:bg-[#e0e0e4] transition-colors cursor-pointer"
            >
              취소
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setEditing(true)}
              className="px-[11px] py-[5px] text-[0.8rem] font-medium bg-primary-light text-primary rounded-lg hover:bg-primary hover:text-white transition-colors cursor-pointer"
            >
              수정
            </button>
            <button
              onClick={() => onToggle(todo.id)}
              className={`px-[10px] py-1 text-[0.8rem] font-medium border-[1.5px] rounded-lg transition-colors cursor-pointer ${
                todo.completed
                  ? 'bg-primary text-white border-primary hover:bg-primary-hover'
                  : 'bg-transparent text-primary border-primary hover:bg-primary hover:text-white'
              }`}
            >
              {todo.completed ? '미완료' : '완료'}
            </button>
            <button
              onClick={() => onDelete(todo.id)}
              className="px-[11px] py-[5px] text-[0.8rem] font-medium bg-danger-light text-danger rounded-lg hover:bg-danger hover:text-white transition-colors cursor-pointer"
            >
              삭제
            </button>
          </>
        )}
      </div>
    </li>
  )
}
