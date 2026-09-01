const express = require('express')
const { pool } = require('../db')

const router = express.Router()

// 单批最多事件条数（SDK 默认 10 条/批，留足余量）
const MAX_BATCH = 100

// POST /track —— 埋点事件上报（@ddmc/track-runtime 批量发送，契约见 ddmc-track README）。
// body 形态：{ platform, events: [...] }（SDK 标准）；裸数组 / 单事件对象（兼容旧版）。
// 匿名用户也要上报（未登录时 uid 缺省），所以不挂 authMiddleware。
function normalize(body) {
  if (Array.isArray(body)) return { platform: '', events: body }
  if (body && typeof body === 'object') {
    if (Array.isArray(body.events)) {
      return { platform: typeof body.platform === 'string' ? body.platform : '', events: body.events }
    }
    return { platform: '', events: [body] }
  }
  return { platform: '', events: [] }
}

function isValidEvent(ev) {
  return (
    ev &&
    typeof ev === 'object' &&
    typeof ev.eventType === 'string' &&
    !!ev.eventType &&
    typeof ev.eventPath === 'string' &&
    !!ev.eventPath &&
    (ev.payload === undefined ||
      (typeof ev.payload === 'object' && ev.payload !== null && !Array.isArray(ev.payload)))
  )
}

router.post('/', async (req, res, next) => {
  const { platform, events } = normalize(req.body || {})
  if (!events.length) {
    return res.status(400).json({ message: '事件不能为空' })
  }
  if (events.length > MAX_BATCH) {
    return res.status(400).json({ message: `单次最多 ${MAX_BATCH} 条` })
  }
  if (!events.every(isValidEvent)) {
    return res.status(400).json({ message: '事件字段不合法' })
  }

  // 多行 INSERT；event_time 取客户端时间戳（毫秒 → timestamptz），缺失时用服务端接收时间
  const params = []
  const rows = events.map((ev, i) => {
    const base = i * 6
    params.push(
      ev.eventType,
      ev.eventPath,
      ev.payload ?? {},
      typeof ev.timestamp === 'number' ? ev.timestamp : null,
      platform,
      ev.uid === undefined ? null : String(ev.uid)
    )
    return `($${base + 1}, $${base + 2}, $${base + 3}, COALESCE(to_timestamp($${base + 4} / 1000.0), now()), $${base + 5}, $${base + 6})`
  })

  try {
    await pool.query(
      `INSERT INTO track_events (event_type, event_path, payload, event_time, platform, uid) VALUES ${rows.join(', ')}`,
      params
    )
    res.status(201).json({ ok: true })
  } catch (e) {
    next(e)
  }
})

module.exports = router
