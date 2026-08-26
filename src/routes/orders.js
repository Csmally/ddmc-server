const express = require('express')
const { pool } = require('../db')
const { authMiddleware } = require('../auth')

const router = express.Router()

// 状态取值：pending 待付款 / paid 待发货 / shipped 待收货 / completed 待评价
const VALID_STATUSES = ['pending', 'paid', 'shipped', 'completed']

router.use(authMiddleware)

// POST /api/orders { items: [{ goodsId, quantity }] }
// 价格以服务端数据库为准，不信任客户端金额
router.post('/', async (req, res, next) => {
  const items = (req.body && req.body.items) || []
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ message: '请选择要结算的商品' })
  }
  if (items.some(it => !it || !Number.isInteger(it.goodsId) || !Number.isInteger(it.quantity) || it.quantity <= 0 || it.quantity > 99)) {
    return res.status(400).json({ message: '商品数量不合法' })
  }

  const client = await pool.connect()
  try {
    const goodsIds = [...new Set(items.map(it => it.goodsId))]
    const goodsRes = await client.query('SELECT id, name, price FROM goods WHERE id = ANY($1)', [goodsIds])
    if (goodsRes.rows.length !== goodsIds.length) {
      return res.status(400).json({ message: '部分商品已下架，请刷新后重试' })
    }
    const goodsMap = goodsRes.rows.reduce((m, g) => { m[g.id] = g; return m }, {})

    const total = items.reduce((sum, it) => sum + goodsMap[it.goodsId].price * it.quantity, 0)

    await client.query('BEGIN')
    const orderRes = await client.query(
      'INSERT INTO orders (user_id, status, total_price) VALUES ($1, $2, $3) RETURNING id, status, total_price AS "totalPrice", created_at AS "createdAt"',
      [req.user.id, 'pending', total]
    )
    for (const it of items) {
      await client.query(
        'INSERT INTO order_items (order_id, goods_id, goods_name, goods_price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [orderRes.rows[0].id, it.goodsId, goodsMap[it.goodsId].name, goodsMap[it.goodsId].price, it.quantity]
      )
    }
    // 下单成功后从服务端购物车移除已购商品
    await client.query('DELETE FROM cart_items WHERE user_id = $1 AND goods_id = ANY($2)', [req.user.id, goodsIds])
    await client.query('COMMIT')
    res.json(orderRes.rows[0])
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {})
    next(e)
  } finally {
    client.release()
  }
})

// GET /api/orders?status= （不带 status 返回全部）
router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query
    let ordersRes
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ message: '无效的订单状态' })
      }
      ordersRes = await pool.query(
        'SELECT id, status, total_price AS "totalPrice", created_at AS "createdAt" FROM orders WHERE user_id = $1 AND status = $2 ORDER BY id DESC',
        [req.user.id, status]
      )
    } else {
      ordersRes = await pool.query(
        'SELECT id, status, total_price AS "totalPrice", created_at AS "createdAt" FROM orders WHERE user_id = $1 ORDER BY id DESC',
        [req.user.id]
      )
    }

    const orders = ordersRes.rows
    if (!orders.length) {
      return res.json({ list: [] })
    }

    const itemsRes = await pool.query(
      'SELECT order_id, goods_id AS "goodsId", goods_name AS "goodsName", goods_price AS "goodsPrice", quantity FROM order_items WHERE order_id = ANY($1)',
      [orders.map(o => o.id)]
    )
    const itemsByOrder = {}
    for (const it of itemsRes.rows) {
      ;(itemsByOrder[it.order_id] = itemsByOrder[it.order_id] || []).push(it)
    }
    res.json({ list: orders.map(o => ({ ...o, items: itemsByOrder[o.id] || [] })) })
  } catch (e) {
    next(e)
  }
})

// POST /api/orders/:id/pay（开发期模拟支付：pending → paid）
router.post('/:id/pay', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const result = await pool.query(
      "UPDATE orders SET status = 'paid' WHERE id = $1 AND user_id = $2 AND status = 'pending' RETURNING id, status",
      [id, req.user.id]
    )
    if (!result.rows.length) {
      return res.status(400).json({ message: '订单不存在或已支付' })
    }
    res.json(result.rows[0])
  } catch (e) {
    next(e)
  }
})

module.exports = router
