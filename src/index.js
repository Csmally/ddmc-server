const express = require('express')
const cors = require('cors')

const categoriesRouter = require('./routes/categories')
const bannersRouter = require('./routes/banners')
const goodsRouter = require('./routes/goods')
const authRouter = require('./routes/auth')
const ordersRouter = require('./routes/orders')
const cartRouter = require('./routes/cart')

const app = express()

// 开发期 CORS 全开，H5 跨域调试需要
app.use(cors())
app.use(express.json())

app.use('/api/categories', categoriesRouter)
app.use('/api/banners', bannersRouter)
app.use('/api/goods', goodsRouter)
app.use('/api/auth', authRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/cart', cartRouter)

// 404
app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' })
})

// 统一错误处理
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: '服务器内部错误' })
})

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`ddmc-server listening on http://127.0.0.1:${port}`)
})
