import type { Request, Response, NextFunction } from 'express'
import type { CreateNoteDto, UpdateNoteDto } from '../../../types/note.types.js'
import * as noteService from '../services/note.service.js'
import { validateNoteInput, parseNoteId, parseListNotesQuery } from '../validators/note.validator.js' // 🟡 Step 1 + 🔵 Step 3 + 🟣 Step 5：引入校验函数
import { AppError } from '../utils/app-error.js' // 🔴 Step 4：引入自定义错误类型

// 🟢 拿所有 notes（🟣 Step 5：支持分页 / 搜索 / 排序）
export const getAllNotes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 🟣 Step 5：解析并校验查询参数（page / limit / search / sortBy / order）
    const parsed = parseListNotesQuery(req.query)
    if (!parsed.ok) {
      // 参数不合法 → 抛 400，走中央错误中间件
      throw new AppError(400, parsed.error, 'INVALID_QUERY')
    }

    // 拿到当前页的数据 + 符合条件的总条数
    const { notes, total } = await noteService.getAll(parsed.options)

    // 🟣 Step 5：响应从「裸数组」改为「数据 + 分页元信息」，方便调用方画分页控件
    res.json({
      data: notes,
      pagination: {
        page: parsed.options.page,
        limit: parsed.options.limit,
        total,
        totalPages: Math.ceil(total / parsed.options.limit),
      },
    })
  } catch (error) {
    next(error)
  }
}

// 🟢 拿某一个 note
export const getNoteById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 🔵 Step 3：先校验路由参数 id，不合法就抛 400
    const id = parseNoteId(req.params.id)
    if (id === null) {
      // 🔴 Step 4：不再直接发响应，改成抛出带 status/code 的 AppError
      throw new AppError(400, 'id must be a positive integer', 'INVALID_ID')
    }

    const note = await noteService.getById(id)
    if (!note) {
      // note 不存在 → 抛 404
      throw new AppError(404, 'Note not found', 'NOT_FOUND')
    }

    res.json(note)
  } catch (error) {
    next(error)
  }
}

// 🟢 新增一个 note
export const createNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data: CreateNoteDto = req.body

    // 🟡 Step 1：先校验输入，title 不合法就抛 400
    const validationError = validateNoteInput(data)
    if (validationError) {
      throw new AppError(400, validationError, 'VALIDATION_ERROR')
    }

    const newNote = await noteService.create(data)
    res.status(201).json(newNote)
  } catch (error) {
    next(error)
  }
}

// 🟢 更新一个 note
export const updateNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 🔵 Step 3：先校验路由参数 id
    const id = parseNoteId(req.params.id)
    if (id === null) {
      throw new AppError(400, 'id must be a positive integer', 'INVALID_ID')
    }

    const data: UpdateNoteDto = req.body

    // 🟡 Step 1：PUT 同样校验 title（当前 service.update 会无脑覆盖 title）
    const validationError = validateNoteInput(data)
    if (validationError) {
      throw new AppError(400, validationError, 'VALIDATION_ERROR')
    }

    const updatedNote = await noteService.update(id, data)
    if (!updatedNote) {
      throw new AppError(404, 'Note not found', 'NOT_FOUND')
    }

    res.json(updatedNote)
  } catch (error) {
    next(error)
  }
}

// 🟢 删除一个 note
export const deleteNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 🔵 Step 3：先校验路由参数 id
    const id = parseNoteId(req.params.id)
    if (id === null) {
      throw new AppError(400, 'id must be a positive integer', 'INVALID_ID')
    }

    const success = await noteService.remove(id)
    if (!success) {
      throw new AppError(404, 'Note not found', 'NOT_FOUND')
    }

    res.status(204).send()
  } catch (error) {
    next(error)
  }
}
