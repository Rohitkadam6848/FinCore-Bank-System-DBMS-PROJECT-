const mysql = require("mysql2/promise");

let pool;

const connectDB = async () => {
  try {
    console.log("ENV:", process.env.MYSQL_USER, process.env.MYSQL_PASSWORD);

    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
    });

    await pool.getConnection();
    console.log("✅ MySQL Connected");
  } catch (err) {
    console.error("❌ DB ERROR:", err.message);
    process.exit(1);
  }
};

const getDB = () => pool;

module.exports = { connectDB, getDB };
