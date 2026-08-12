export interface Note {
  id: number
  title: string
  content: string
  created_at: Date // 与数据库真实列名 / API 返回字段对齐（原为 createdAt，与运行时不符）
}

export interface CreateNoteDto {
  title: string
  content: string
}
export interface UpdateNoteDto {
  title?: string
  content?: string
}
