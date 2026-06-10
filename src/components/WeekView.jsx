const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일']

export function getToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function getWeekMonday(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const day = date.getDay()
  date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day))
  return toDateKey(date)
}

function getWeekDates(mondayStr) {
  const [y, m, d] = mondayStr.split('-').map(Number)
  const dates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(y, m - 1, d + i)
    dates.push(toDateKey(date))
  }
  return dates
}

function formatWeekRange(mondayStr, sundayStr) {
  const [, mm, md] = mondayStr.split('-').map(Number)
  const [, sm, sd] = sundayStr.split('-').map(Number)
  return mm === sm
    ? `${mm}월 ${md}일 ~ ${sd}일`
    : `${mm}월 ${md}일 ~ ${sm}월 ${sd}일`
}

function shiftWeek(mondayStr, direction) {
  const [y, m, d] = mondayStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + direction * 7)
  return toDateKey(date)
}

export default function WeekView({ todos, selectedDate, weekMonday, onDateSelect, onWeekChange }) {
  const today     = getToday()
  const weekDates = getWeekDates(weekMonday)

  function getTodoCount(dateStr) {
    return todos.filter(t => t.date === dateStr).length
  }

  return (
    <div className="bg-white border-[1.5px] border-border rounded-xl px-4 py-3.5 mb-3.5">
      <div className="flex items-center justify-between mb-2.5">
        <button
          onClick={() => onWeekChange(shiftWeek(weekMonday, -1))}
          className="w-7 h-7 bg-primary-light text-primary rounded-[7px] text-[1.3rem] leading-none flex items-center justify-center hover:bg-primary hover:text-white transition-all cursor-pointer"
        >
          ‹
        </button>
        <span className="text-[0.85rem] font-semibold text-muted">
          {formatWeekRange(weekDates[0], weekDates[6])}
        </span>
        <button
          onClick={() => onWeekChange(shiftWeek(weekMonday, +1))}
          className="w-7 h-7 bg-primary-light text-primary rounded-[7px] text-[1.3rem] leading-none flex items-center justify-center hover:bg-primary hover:text-white transition-all cursor-pointer"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDates.map((dateStr, idx) => {
          const [,, dayNum] = dateStr.split('-').map(Number)
          const count      = getTodoCount(dateStr)
          const isToday    = dateStr === today
          const isSelected = dateStr === selectedDate
          const isSunday   = idx === 6

          return (
            <button
              key={dateStr}
              onClick={() => onDateSelect(dateStr)}
              className={`flex flex-col items-center gap-[3px] py-[7px] px-0.5 border-[1.5px] rounded-[10px] cursor-pointer transition-all ${
                isSelected
                  ? 'bg-primary-light border-primary'
                  : 'bg-transparent border-transparent hover:bg-primary-light'
              }`}
            >
              <span className={`text-[0.72rem] font-medium ${
                isSelected ? 'text-primary' :
                isSunday   ? 'text-danger'  : 'text-muted'
              }`}>
                {DAY_NAMES[idx]}
              </span>
              <span className={`w-7 h-7 flex items-center justify-center text-[0.88rem] font-semibold rounded-full ${
                isToday    ? 'bg-primary text-white'   :
                isSelected ? 'text-primary'            :
                isSunday   ? 'text-danger'             : 'text-foreground'
              }`}>
                {dayNum}
              </span>
              <span className="text-[0.7rem] font-semibold text-primary min-h-[13px] leading-[13px]">
                {count > 0 ? count : ''}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
