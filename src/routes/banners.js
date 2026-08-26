const express = require('express')
const { pool } = require('../db')

const router = express.Router()

// GET /api/banners
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, title, color FROM banners ORDER BY id')
    res.json(result.rows)
  } catch (e) {
    next(e)
  }
})

module.exports = router
