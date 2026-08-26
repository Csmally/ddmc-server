const express = require('express')
const { pool } = require('../db')
const { hashPassword, verifyPassword, signToken, authMiddleware } = require('../auth')

const router = express.Router()

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/

// 只返回公开字段，不带密码哈希
function toUser (row) {
  return { id: row.id, username: row.username, nickname: row.nickname }
}

// POST /api/auth/register {username, password, nickname?}
router.post('/register', async (req, res, next) => {
  try {
    const { username, password, nickname } = req.body || {}
    if (!username || !USERNAME_RE.test(username)) {
      return res.status(400).json({ message: '用户名需为 3-20 位字母、数字或下划线' })
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: '密码至少 6 位' })
    }
    const exists = await pool.query('SELECT id FROM users WHERE username = $1', [username])
    if (exists.rows.length) {
      return res.status(409).json({ message: '用户名已存在' })
    }
    const result = await pool.query(
      'INSERT INTO users (username, nickname, password_hash) VALUES ($1, $2, $3) RETURNING id, username, nickname',
      [username, nickname || username, hashPassword(String(password))]
    )
    const user = toUser(result.rows[0])
    res.json({ token: signToken(user), user })
  } catch (e) {
    next(e)
  }
})

// POST /api/auth/login {username, password}
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {}
    if (!username || !password) {
      return res.status(400).json({ message: '请输入用户名和密码' })
    }
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username])
    const row = result.rows[0]
    if (!row || !verifyPassword(String(password), row.password_hash)) {
      return res.status(401).json({ message: '用户名或密码错误' })
    }
    const user = toUser(row)
    res.json({ token: signToken(user), user })
  } catch (e) {
    next(e)
  }
})

// GET /api/auth/me（Bearer token）
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, username, nickname FROM users WHERE id = $1', [req.user.id])
    if (!result.rows.length) {
      return res.status(401).json({ message: '用户不存在' })
    }
    res.json(result.rows[0])
  } catch (e) {
    next(e)
  }
})

module.exports = router
