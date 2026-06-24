import { redirect } from 'next/navigation'

// 수정 페이지는 필요 없음 (인라인 수정 기능 사용)
export default function TodoIdPage() {
  redirect('/todos')
}
