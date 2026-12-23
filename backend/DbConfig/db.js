require("dotenv").config();

const mysql = require("mysql2/promise");

const useSsl = String(process.env.DB_SSL || "").toLowerCase() === "true";

const dbConfig = {
  host: process.env.DB_HOST || process.env.HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || process.env.USER,
  password: process.env.DB_PASSWORD || process.env.PASSWORD,
  database: process.env.DB_NAME || process.env.DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 15000,
};

if (useSsl) {
  dbConfig.ssl = { rejectUnauthorized: false };
}

const db = mysql.createPool(dbConfig);

// Verify database connectivity on startup without crashing on transient boot delays
(async () => {
  try {
    const connection = await db.getConnection();
    console.log("MySQL pool connected successfully");
    connection.release();
  } catch (err) {
    console.error("MySQL connection failed:", err.message);
  }
})();

module.exports = db;
