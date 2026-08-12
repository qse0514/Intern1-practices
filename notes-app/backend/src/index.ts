import express from 'express'
import cors from 'cors'
import router from './routes/note.routes.js'
import { errorHandler } from './middlewares/error-handler.js' // 🔴 Step 4：引入中央错误处理中间件

const app = express()           // 🟢 建立一个 Express app
const PORT = 3000               // 🟢 定义 port

app.use(cors())
app.use(express.json())  // 🟢 Middleware：让 Express 看得懂 JSON 格式的 request body

app.use('/api/notes', router)

// 🔴 Step 4：中央错误处理中间件，必须注册在「所有路由之后」
// controller 里任何 next(error) 传出来的错误，都会流到这里被统一处理
app.use(errorHandler)

app.listen(PORT, () => {      // 🟢 讓 Express app 監聽 port
  console.log(`Server is listening on port ${PORT}`)
})


