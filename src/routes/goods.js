const express = require('express')
const { pool } = require('../db')

const router = express.Router()

// GET /api/goods?categoryId=&keyword=&sort=&limit=&offset=
router.get('/', async (req, res, next) => {
  try {
    const { categoryId, keyword, sort, limit, offset } = req.query
    const conditions = []
    const params = []

    if (categoryId) {
      params.push(Number(categoryId))
      conditions.push(`category_id = $${params.length}`)
    }
    if (keyword) {
      params.push(`%${keyword}%`)
      conditions.push(`name ILIKE $${params.length}`)
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''
    const orderBy = sort === 'sales' ? 'ORDER BY sales DESC, id ASC' : 'ORDER BY id ASC'

    const totalRes = await pool.query(`SELECT count(*)::int AS total FROM goods ${where}`, params)
    const listRes = await pool.query(
      `SELECT id, category_id AS "categoryId", name, price, origin_price AS "originPrice", image, sales
         FROM goods ${where} ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, Number(limit) || 100, Number(offset) || 0]
    )

    res.json({ list: listRes.rows, total: totalRes.rows[0].total })
  } catch (e) {
    next(e)
  }
})

// GET /api/goods/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: '无效的商品 id' })
    }
    const result = await pool.query(
      `SELECT id, category_id AS "categoryId", name, price, origin_price AS "originPrice", image, sales
         FROM goods WHERE id = $1`,
      [id]
    )
    if (!result.rows.length) {
      return res.status(404).json({ message: '商品不存在' })
    }
    res.json(result.rows[0])
  } catch (e) {
    next(e)
  }
})

module.exports = router
