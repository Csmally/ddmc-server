/**
 * 建表 + 灌入种子数据（幂等，开发用）
 * users 表不动，业务数据每次清空重灌
 */
const fs = require('fs')
const path = require('path')
const { pool } = require('./db')
const { categories, goodsList, banners } = require('./seed-data')

async function main () {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
  await pool.query(schema)

  // 清空业务表（级联清 goods），自增归零
  await pool.query('TRUNCATE goods, banners, categories RESTART IDENTITY CASCADE')

  for (const c of categories) {
    await pool.query('INSERT INTO categories (id, name, sort) VALUES ($1, $2, $3)', [c.id, c.name, c.id])
  }
  for (const g of goodsList) {
    await pool.query(
      'INSERT INTO goods (id, category_id, name, price, origin_price, image, sales) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [g.id, g.categoryId, g.name, g.price, g.originPrice, g.image, g.sales]
    )
  }
  for (const b of banners) {
    await pool.query('INSERT INTO banners (title, color) VALUES ($1, $2)', [b.title, b.color])
  }

  // 显式指定 id 插入不会推进自增序列，手动对齐，避免后续无 id 插入冲突
  await pool.query("SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT max(id) FROM categories))")
  await pool.query("SELECT setval(pg_get_serial_sequence('goods', 'id'), (SELECT max(id) FROM goods))")

  // demo 订单：给测试账号补几个不同状态的订单，便于查看订单列表各状态
  await pool.query('DELETE FROM orders') // 级联删除 order_items
  const demoUser = await pool.query("SELECT id FROM users WHERE username = 'testuser'")
  if (demoUser.rows.length) {
    const userId = demoUser.rows[0].id
    const demoOrders = [
      { status: 'paid', items: [{ g: 1, qty: 1 }, { g: 16, qty: 2 }] },
      { status: 'shipped', items: [{ g: 7, qty: 1 }] },
      { status: 'completed', items: [{ g: 15, qty: 2 }, { g: 24, qty: 1 }] }
    ]
    for (const demo of demoOrders) {
      const total = demo.items.reduce((sum, it) => {
        const g = goodsList.find(x => x.id === it.g)
        return sum + g.price * it.qty
      }, 0)
      const orderRes = await pool.query(
        'INSERT INTO orders (user_id, status, total_price) VALUES ($1, $2, $3) RETURNING id',
        [userId, demo.status, total]
      )
      for (const it of demo.items) {
        const g = goodsList.find(x => x.id === it.g)
        await pool.query(
          'INSERT INTO order_items (order_id, goods_id, goods_name, goods_price, quantity) VALUES ($1, $2, $3, $4, $5)',
          [orderRes.rows[0].id, g.id, g.name, g.price, it.qty]
        )
      }
    }
    console.log('demo orders seeded for testuser')
  }

  console.log(`seed done: ${categories.length} categories, ${goodsList.length} goods, ${banners.length} banners`)
  await pool.end()
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
