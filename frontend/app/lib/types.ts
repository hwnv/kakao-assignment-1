// API 응답 타입
export interface TodoApi {
  id: number
  date: string
  content: string
  finished: boolean
}

// 프론트엔드 타입
export interface Todo {
  id: number
  date: string
  text: string
  completed: boolean
}

export interface TodoCreate {
  date: string
  content: string
  finished?: boolean
}

export interface TodoUpdate {
  id: number
  content: string
}
