import type { Response } from 'express'

// 📦 Step 2：统一错误响应格式
// 全项目所有错误响应都长这一个样子，调用方（Postman / 前端 / 其他服务）拿到的结构永远一致：
//   { "error": { "message": "...", "code": "..." } }
// - message：给「人」看的、可读的错误描述（文案可能会改）
// - code：给「程序」看的、稳定的错误码（前端可以根据它做判断，而不用去匹配 message 文案）
export interface ErrorResponse {
  error: {
    message: string
    code: string
  }
}

// 一个统一发送错误响应的小工具，避免每个 controller 各自手写 { error: { ... } } 结构而写乱。
// 把「错误长什么样」这件事收敛到这一个函数里；以后 Step 4 的中央错误中间件也会复用它。
export const sendError = (
  res: Response, // Express 的响应对象，用来真正把响应发出去
  status: number, // HTTP 状态码，比如 400 / 404 / 500
  message: string, // 可读的错误信息
  code: string // 机器可读的错误码，比如 'VALIDATION_ERROR' / 'NOT_FOUND'
): void => {
  // 按统一结构组装 body（用 ErrorResponse 类型约束，保证结构不会写错）
  const body: ErrorResponse = {
    error: { message, code },
  }

  // 用传入的状态码发送 JSON 响应
  res.status(status).json(body)
}
