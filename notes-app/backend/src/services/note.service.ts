import pool from '../db.js'
import type { Note, CreateNoteDto, UpdateNoteDto } from '../../../types/note.types.js'
import type { ListNotesOptions } from '../validators/note.validator.js' // 🟣 Step 5：查询选项类型

// 🟣 Step 5：带分页 / 搜索 / 排序地拿 notes
// 返回当前页的数据 notes + 符合条件的总条数 total（用于算总页数）
export const getAll = async (
  options: ListNotesOptions
): Promise<{ notes: Note[]; total: number }> => {
  // 有搜索关键字就加 WHERE title LIKE ?，用参数化查询防注入
  const whereClause = options.search ? 'WHERE title LIKE ?' : ''
  const whereParams = options.search ? [`%${options.search}%`] : []

  // 第一条 SQL：先查「符合条件的总条数」，用来算总页数（分页元信息）
  const countSql = `SELECT COUNT(*) AS total FROM notes ${whereClause}`
  const [countRows] = await pool.query(countSql, whereParams)
  const total = (countRows as { total: number }[])[0]?.total ?? 0

  // 第二条 SQL：再查「当前这一页的数据」
  // ⚠️ sortBy / order 不能用 ? 参数化，但它们已在 validator 用白名单校验过，可安全拼接；
  //    search / limit / offset 用 ? 参数化，防注入。
  const dataSql =
    `SELECT * FROM notes ${whereClause} ` +
    `ORDER BY \`${options.sortBy}\` ${options.order} ` +
    `LIMIT ? OFFSET ?`
  const dataParams = [...whereParams, options.limit, options.offset]
  const [rows] = await pool.query(dataSql, dataParams)

  return { notes: rows as Note[], total }
}

// 🟢 拿某一个 note
export const getById = async (id: number): Promise<Note | undefined> => {
  const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [id])
  const notes = rows as Note[]
  return notes[0]
}

// 🟢 新增一个 note
export const create = async (data: CreateNoteDto): Promise<Note> => {
  const [result] = await pool.query(
    'INSERT INTO notes (title, content) VALUES (?, ?)',
    [data.title, data.content]
  )
  const insertId = (result as any).insertId
  return getById(insertId) as Promise<Note>
}

// 🟢 更新一个 note
export const update = async (id: number, data: UpdateNoteDto): Promise<Note | undefined> => {
  await pool.query(
    'UPDATE notes SET title = ?, content = ? WHERE id = ?',
    [data.title, data.content, id]
  )
  return getById(id)
}

// 🟢 删除一个 note
export const remove = async (id: number): Promise<boolean> => {
  const [result] = await pool.query('DELETE FROM notes WHERE id = ?', [id])
  return (result as any).affectedRows > 0
}
