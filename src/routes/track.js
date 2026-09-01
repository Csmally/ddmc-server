const express = require('express')
const { pool } = require('../db')

const router = express.Router()

// POST /track —— 埋点事件上报（@ddmc/track-runtime 的 $track 即发即送到这里，
// HTTP 契约见 ddmc-track README「上报链路与 HTTP 契约」）。
// 匿名用户也要上报（未登录时 uid 缺省），所以不挂 authMiddleware。
router.post('/', async (req, res, next) => {
  const body = req.body || {}
  if (typeof body.eventType !== 'string' || !body.eventType) {
    return res.status(400).json({ message: 'eventType 不合法' })
  }
  if (typeof body.eventPath !== 'string' || !body.eventPath) {
    return res.status(400).json({ message: 'eventPath 不合法' })
  }
  if (
    body.payload !== undefined &&
    (typeof body.payload !== 'object' || body.payload === null || Array.isArray(body.payload))
  ) {
    return res.status(400).json({ message: 'payload 不合法' })
  }

  try {
    // event_time 取客户端时间戳（毫秒 → timestamptz），缺失时用服务端接收时间
    await pool.query(
      `INSERT INTO track_events (event_type, event_path, payload, event_time, platform, uid)
       VALUES ($1, $2, $3, COALESCE(to_timestamp($4 / 1000.0), now()), $5, $6)`,
      [
        body.eventType,
        body.eventPath,
        body.payload ?? {},
        typeof body.timestamp === 'number' ? body.timestamp : null,
        typeof body.platform === 'string' ? body.platform : '',
        body.uid === undefined ? null : String(body.uid),
      ]
    )
    res.status(201).json({ ok: true })
  } catch (e) {
    next(e)
  }
})

module.exports = router
