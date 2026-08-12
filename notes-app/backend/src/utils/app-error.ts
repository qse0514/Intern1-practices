// 🔴 Step 4：自定义错误类型 AppError
// 普通的 Error 只带一个 message。我们继承它，额外挂上两样东西：
//   - status：这个错误对应的 HTTP 状态码（比如 400 / 404）
//   - code：机器可读的错误码（比如 'VALIDATION_ERROR' / 'NOT_FOUND'）
// 这样 controller 只需要「抛出一个带了状态码和 code 的错误」，
// 至于怎么把它变成响应，统一交给中央错误中间件去做。
export class AppError extends Error {
  public readonly status: number // 对应的 HTTP 状态码
  public readonly code: string // 机器可读的错误码

  constructor(status: number, message: string, code: string) {
    super(message) // 调用父类 Error 的构造函数，把可读的 message 存进去
    this.status = status // 记录状态码，供错误中间件读取
    this.code = code // 记录错误码，供错误中间件读取
    this.name = 'AppError' // 给错误起个名字，调试 / 打日志时好区分
  }
}
