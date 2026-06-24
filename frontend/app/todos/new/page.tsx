import { redirect } from 'next/navigation'

// 새 페이지는 필요 없음 (메인 페이지에서 직접 입력)
export default function NewTodoPage() {
  redirect('/todos')
}

