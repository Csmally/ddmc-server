const { Pool } = require('pg')

// pg 驱动默认读取 PGUSER/PGHOST/PGPASSWORD/PGDATABASE 等环境变量
const pool = new Pool()

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params)
}
