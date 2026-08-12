import axios from 'axios'

const BASE_URL = 'http://localhost:3000/api/notes'

export interface Note {
  id: number
  title: string
  content: string
  created_at: string // 与后端真实返回字段对齐（原为 createdAt，与运行时不符）
}

// 后端 GET /api/notes 现在返回「分页结构」，不再是裸数组
export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedNotes {
  data: Note[]
  pagination: Pagination
}

// 拿一页（🟣 知识点4：服务端分页）
// 传入 { page, limit }，axios 的 params 会自动拼成 ?page=..&limit=..
// 返回整个 { data, pagination }，因为分页控件需要 pagination.total 来算总页数
export const getNotes = async (
  params: { page: number; limit: number }
): Promise<PaginatedNotes> => {
  const res = await axios.get<PaginatedNotes>(BASE_URL, { params })
  return res.data
}

// 拿单一
export const getNoteById = async (id: number): Promise<Note> => {
  const res = await axios.get(`${BASE_URL}/${id}`)
  return res.data
}

// 新增
export const createNote = async (data: { title: string; content: string }): Promise<Note> => {
  const res = await axios.post(BASE_URL, data)
  return res.data
}

// 更新
export const updateNote = async (id: number, data: { title?: string; content?: string }): Promise<Note> => {
  const res = await axios.put(`${BASE_URL}/${id}`, data)
  return res.data
}

// 删除
export const deleteNote = async (id: number): Promise<void> => {
  await axios.delete(`${BASE_URL}/${id}`)
}
