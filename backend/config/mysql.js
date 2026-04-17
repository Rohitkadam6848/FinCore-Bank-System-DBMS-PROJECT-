const mysql = require("mysql2/promise");

let pool = null;

const initMySQL = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // Test connection
    const connection = await pool.getConnection();
    console.log("✅ MySQL Connected Successfully");
    connection.release();

    return pool;
  } catch (error) {
    console.error("❌ MySQL Connection Error:", error.message);
    process.exit(1);
  }
};

const getMySQLPool = () => {
  if (!pool) {
    throw new Error("MySQL pool not initialized");
  }
  return pool;
};

module.exports = { initMySQL, getMySQLPool };
