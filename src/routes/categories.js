const express = require('express')
const { pool } = require('../db')

const router = express.Router()

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, name FROM categories ORDER BY sort, id')
    res.json(result.rows)
  } catch (e) {
    next(e)
  }
})

module.exports = router
