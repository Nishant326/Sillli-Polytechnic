/**
 * One-command script to create an admin account in MySQL.
 *
 * Usage:
 *   cd backend
 *   node scripts/createAdmin.js "Admin Name" "admin@example.com" "YourPassword"
 *
 * Reads DB credentials from backend/.env (DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME).
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const db = require("../DbConfig/db");
const { hashPassword } = require("../utils/password");

async function main() {
  const name = (process.argv[2] || "").trim();
  const email = (process.argv[3] || "").trim().toLowerCase();
  const password = process.argv[4] || "";

  if (!name || !email || !password) {
    console.error(
      'Usage: node scripts/createAdmin.js "Admin Name" "admin@example.com" "YourPassword"'
    );
    process.exit(1);
  }

  if (password.length < 6) {
    console.error("Error: Password must be at least 6 characters long.");
    process.exit(1);
  }

  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [existing] = await db.query(
      "SELECT id FROM admins WHERE LOWER(TRIM(email)) = ?",
      [email]
    );

    const hash = await hashPassword(password);

    if (existing.length > 0) {
      await db.query(
        "UPDATE admins SET name = ?, password = ?, role = 'admin' WHERE id = ?",
        [name, hash, existing[0].id]
      );
      console.log(`Updated existing admin account: ${email}`);
    } else {
      await db.query(
        "INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, 'admin')",
        [name, email, hash]
      );
      console.log(`Created admin account successfully: ${email}`);
    }

    process.exit(0);
  } catch (err) {
    console.error("Failed to create admin:", err.message);
    process.exit(1);
  }
}

main();
