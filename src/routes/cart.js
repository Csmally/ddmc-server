const express = require('express')
const { pool } = require('../db')
const { authMiddleware } = require('../auth')

const router = express.Router()

router.use(authMiddleware)

// 查询某用户购物车，返回 [{ goodsId, quantity, goods: {id, name, price, image} }]
async function listCart (userId) {
  const result = await pool.query(
    `SELECT g.id, g.name, g.price, g.image, ci.quantity
       FROM cart_items ci
       JOIN goods g ON g.id = ci.goods_id
      WHERE ci.user_id = $1
      ORDER BY ci.id DESC`,
    [userId]
  )
  return result.rows.map(r => ({
    goodsId: r.id,
    quantity: r.quantity,
    goods: { id: r.id, name: r.name, price: r.price, image: r.image }
  }))
}

// GET /api/cart
router.get('/', async (req, res, next) => {
  try {
    res.json({ list: await listCart(req.user.id) })
  } catch (e) {
    next(e)
  }
})

// POST /api/cart { goodsId, quantity } 加购（已存在则数量累加，上限 99）
router.post('/', async (req, res, next) => {
  try {
    const { goodsId, quantity = 1 } = req.body || {}
    if (!Number.isInteger(goodsId) || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ message: '参数不合法' })
    }
    const goods = await pool.query('SELECT id FROM goods WHERE id = $1', [goodsId])
    if (!goods.rows.length) {
      return res.status(400).json({ message: '商品不存在' })
    }
    await pool.query(
      `INSERT INTO cart_items (user_id, goods_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, goods_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 99)`,
      [req.user.id, goodsId, quantity]
    )
    res.json({ list: await listCart(req.user.id) })
  } catch (e) {
    next(e)
  }
})

// POST /api/cart/sync { items: [{goodsId, quantity}] } 登录时合并本地购物车
router.post('/sync', async (req, res, next) => {
  try {
    const items = (req.body && req.body.items) || []
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: '参数不合法' })
    }
    for (const it of items) {
      if (!it || !Number.isInteger(it.goodsId) || !Number.isInteger(it.quantity) || it.quantity <= 0) continue
      await pool.query(
        `INSERT INTO cart_items (user_id, goods_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, goods_id)
         DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 99)`,
        [req.user.id, it.goodsId, it.quantity]
      )
    }
    res.json({ list: await listCart(req.user.id) })
  } catch (e) {
    next(e)
  }
})

// PUT /api/cart/:goodsId { quantity } 设置数量（<=0 视为删除）
router.put('/:goodsId', async (req, res, next) => {
  try {
    const goodsId = Number(req.params.goodsId)
    const { quantity } = req.body || {}
    if (!Number.isInteger(quantity)) {
      return res.status(400).json({ message: '参数不合法' })
    }
    if (quantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND goods_id = $2', [req.user.id, goodsId])
    } else {
      await pool.query(
        'UPDATE cart_items SET quantity = LEAST($3, 99) WHERE user_id = $1 AND goods_id = $2',
        [req.user.id, goodsId, quantity]
      )
    }
    res.json({ list: await listCart(req.user.id) })
  } catch (e) {
    next(e)
  }
})

// DELETE /api/cart/:goodsId
router.delete('/:goodsId', async (req, res, next) => {
  try {
    const goodsId = Number(req.params.goodsId)
    await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND goods_id = $2', [req.user.id, goodsId])
    res.json({ list: await listCart(req.user.id) })
  } catch (e) {
    next(e)
  }
})

module.exports = router
