const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  database: process.env.DB_NAME || 'spendly',
  user: process.env.DB_USER || 'spendly_user',
  password: process.env.DB_PASSWORD || 'spendly_pass',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function waitForDB(maxRetries = 30, delayMs = 2000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const conn = await pool.getConnection();
      console.log('Database connected successfully');
      conn.release();
      return true;
    } catch (err) {
      console.log(`Waiting for database... (attempt ${i + 1}/${maxRetries})`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error('Could not connect to database after max retries');
}

async function checkConnection() {
  try {
    const conn = await pool.getConnection();
    conn.release();
    return true;
  } catch {
    return false;
  }
}

module.exports = { pool, waitForDB, checkConnection };
