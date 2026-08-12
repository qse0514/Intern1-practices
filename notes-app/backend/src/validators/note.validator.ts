// 📋 Step 1：输入校验
// 这个函数负责校验 note 的 title 字段，POST 和 PUT 共用同一套规则。
// 设计成「纯函数」：只根据传入的 body 返回结果，不碰 req / res，方便复用和单元测试。
// 返回值约定：
//   - 校验通过 → 返回 null
//   - 校验失败 → 返回一段清晰的错误说明字符串（由调用方决定怎么用）

// 参数类型故意写成 { title?: unknown }，因为 req.body 是客户端传来的、不可信的数据：
// title 可能根本没传、也可能被传成数字 / 布尔 / 对象，所以在运行时逐一检查最安全。
export const validateNoteInput = (body: { title?: unknown }): string | null => {
  const title = body.title // 取出 title 字段（此时静态类型是 unknown）

  // 第 1 关：title 完全没传（undefined 或 null）→ 不合法
  if (title === undefined || title === null) {
    return 'title is required'
  }

  // 第 2 关：title 传了，但不是字符串（比如传成了数字、布尔、对象）→ 不合法
  if (typeof title !== 'string') {
    return 'title must be a string'
  }

  // 第 3 关：title 是字符串，但 trim() 去掉首尾空白后长度为 0
  //          → 说明它要么是空字符串 ""，要么只有空格 "   "，两种都不合法
  if (title.trim().length === 0) {
    return 'title cannot be empty or only whitespace'
  }

  // 三关全部通过 → 校验成功
  return null
}

// 🔵 Step 3：把路由参数 id 转成合法的正整数
// 路由里的 :id 永远是字符串（比如 "5" / "abc"），这里统一「转换 + 校验」：
//   - 合法   → 返回对应的正整数
//   - 不合法 → 返回 null，交给调用方返回 400（请求参数不合法）
// 参数写成 unknown，是因为 req.params.id 在类型上可能是 string / string[] / undefined，
// 都是不可信的路由输入，所以先在运行时卡住「必须是字符串」最稳。
export const parseNoteId = (raw: unknown): number | null => {
  // 只接受字符串形式的 id；数组（?id=1&id=2）、undefined 等一律视为不合法
  if (typeof raw !== 'string') {
    return null
  }

  const id = Number(raw) // 字符串转数字；"abc" / "" 之类会变成 NaN

  // 必须同时满足「是整数」且「大于 0」，借此排除掉：
  //   NaN（非数字）、小数（1.5）、负数（-1）、0
  if (!Number.isInteger(id) || id <= 0) {
    return null
  }

  return id // 合法，返回这个正整数
}

// 🟣 Step 5：GET /api/notes 的查询参数（分页 + 搜索 + 排序）解析与校验

// service 最终需要的、已经校验干净的查询选项
export interface ListNotesOptions {
  page: number // 第几页（从 1 开始）
  limit: number // 每页多少条
  offset: number // 要跳过多少条 = (page - 1) * limit，service 直接拿来用
  search: string | null // 搜索关键字（对 title 模糊匹配）；null 表示不搜索
  sortBy: string // 排序字段（已通过白名单校验的真实列名）
  order: 'ASC' | 'DESC' // 排序方向
}

// 解析结果：要么成功并带上 options，要么失败并带上错误信息（交给 controller 抛 400）
export type ParseListQueryResult =
  | { ok: true; options: ListNotesOptions }
  | { ok: false; error: string }

// 允许排序的字段白名单。
// ⚠️ 关键安全点：排序字段(列名)和方向(ASC/DESC)没法用 ? 占位符参数化，只能拼进 SQL 字符串，
//    所以必须用白名单卡死取值范围，杜绝 SQL 注入。
const ALLOWED_SORT_FIELDS = ['id', 'title', 'created_at']

// 小工具：只接受字符串形式的查询值；数组(?a=1&a=2)、对象、undefined 都当作「没传」
const readString = (value: unknown): string | undefined => {
  return typeof value === 'string' ? value : undefined
}

// 小工具：判断一个字符串是不是正整数
const isPositiveInt = (raw: string): boolean => {
  const n = Number(raw)
  return Number.isInteger(n) && n > 0
}

export const parseListNotesQuery = (query: Record<string, unknown>): ParseListQueryResult => {
  // ---- page：默认 1；传了就必须是正整数 ----
  let page = 1
  const rawPage = readString(query.page)
  if (rawPage !== undefined) {
    if (!isPositiveInt(rawPage)) {
      return { ok: false, error: 'page must be a positive integer' }
    }
    page = Number(rawPage)
  }

  // ---- limit：默认 10；传了必须是 1~100 的正整数（设上限，防止一次拉太多数据）----
  let limit = 10
  const rawLimit = readString(query.limit)
  if (rawLimit !== undefined) {
    if (!isPositiveInt(rawLimit) || Number(rawLimit) > 100) {
      return { ok: false, error: 'limit must be an integer between 1 and 100' }
    }
    limit = Number(rawLimit)
  }

  // ---- search：可选；trim 后为空就当作没搜索 ----
  let search: string | null = null
  const rawSearch = readString(query.search)
  if (rawSearch !== undefined && rawSearch.trim() !== '') {
    search = rawSearch.trim()
  }

  // ---- sortBy：默认 created_at；传了必须在白名单里 ----
  let sortBy = 'created_at'
  const rawSortBy = readString(query.sortBy)
  if (rawSortBy !== undefined) {
    if (!ALLOWED_SORT_FIELDS.includes(rawSortBy)) {
      return { ok: false, error: `sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(', ')}` }
    }
    sortBy = rawSortBy
  }

  // ---- order：默认 desc；传了必须是 asc / desc（大小写不敏感）----
  let order: 'ASC' | 'DESC' = 'DESC'
  const rawOrder = readString(query.order)
  if (rawOrder !== undefined) {
    const normalized = rawOrder.toUpperCase()
    if (normalized !== 'ASC' && normalized !== 'DESC') {
      return { ok: false, error: "order must be 'asc' or 'desc'" }
    }
    order = normalized
  }

  // ---- 全部校验通过，组装最终选项；offset 顺手算好 ----
  return {
    ok: true,
    options: {
      page,
      limit,
      offset: (page - 1) * limit,
      search,
      sortBy,
      order,
    },
  }
}
