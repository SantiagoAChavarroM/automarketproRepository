// config/mysql.js
// CHANGE_TABLE_NAME if database name changes

import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export const mysqlPool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// función para probar conexión
export async function testConnection() {
  try {
    const connection = await mysqlPool.getConnection();
    console.log("✅ MySQL connected");
    connection.release();
  } catch (error) {
    console.error("MySQL connection error:", error.message);
  }
}
