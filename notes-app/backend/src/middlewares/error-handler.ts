import type { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/app-error.js'
import { sendError } from '../utils/error-response.js'

// 🔴 Step 4：中央错误处理中间件
// Express 里「带 4 个参数 (err, req, res, next)」的中间件是特殊的：
// Express 靠「参数个数是 4」来识别它是「错误处理器」。
// 所有 controller 里 next(error) 传过来的错误，最终都汇集到这里被统一处理，
// controller 自己不再各写各的错误响应。
export const errorHandler = (
  err: unknown, // 被 throw 出来的东西什么类型都可能，所以用 unknown 最诚实
  req: Request,
  res: Response,
  next: NextFunction // 第 4 个参数必须存在，否则 Express 不会把它当错误处理器
): void => {
  // 极端情况：如果响应已经开始往外发了，又冒出错误，不能再发第二次，
  // 交回给 Express 内置的默认处理器兜底
  if (res.headersSent) {
    next(err)
    return
  }

  // 情况一：我们主动抛出的、可预期的业务错误（自带 status 和 code）→ 照它说的返回
  if (err instanceof AppError) {
    sendError(res, err.status, err.message, err.code)
    return
  }

  // 情况二：没预料到的错误（数据库连不上、SQL 写错等）→ 一律当作 500
  // 把真实错误打到服务器日志里给开发者排查；但绝不把内部细节 / 堆栈泄露给客户端
  console.error('[Unexpected Error]', err)
  sendError(res, 500, 'Internal server error', 'INTERNAL_ERROR')
}
