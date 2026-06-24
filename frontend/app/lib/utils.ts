export function getToday(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function getWeekMonday(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const day = date.getDay()
  date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day))
  return toDateKey(date)
}

export function getWeekDates(mondayStr: string): string[] {
  const [y, m, d] = mondayStr.split('-').map(Number)
  const dates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(y, m - 1, d + i)
    dates.push(toDateKey(date))
  }
  return dates
}

export function formatWeekRange(mondayStr: string, sundayStr: string): string {
  const [, mm, md] = mondayStr.split('-').map(Number)
  const [, sm, sd] = sundayStr.split('-').map(Number)
  return mm === sm
    ? `${mm}월 ${md}일 ~ ${sd}일`
    : `${mm}월 ${md}일 ~ ${sm}월 ${sd}일`
}

export function shiftWeek(mondayStr: string, direction: number): string {
  const [y, m, d] = mondayStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + direction * 7)
  return toDateKey(date)
}

export const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일']
