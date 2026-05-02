const oracledb = require('oracledb');
require('dotenv').config();

// Use thin mode (no Oracle client installation needed)
oracledb.initOracleClient(); // comment this out if you get errors, thin mode is default

let pool;

async function initialize() {
  try {
    pool = await oracledb.createPool({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECTION_STRING,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 1
    });
    console.log('✅ Oracle DB connection pool created');
  } catch (err) {
    console.error('❌ DB pool creation failed:', err.message);
    process.exit(1);
  }
}

async function query(sql, binds = [], options = {}) {
  let connection;
  try {
    connection = await pool.getConnection();
    options.outFormat = oracledb.OUT_FORMAT_OBJECT;
    const result = await connection.execute(sql, binds, options);
    return result;
  } finally {
    if (connection) await connection.close();
  }
}

async function close() {
  if (pool) await pool.close(0);
}

module.exports = { initialize, query, close };