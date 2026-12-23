const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../DbConfig/db");
const { requireAdmin, signAdminToken } = require("../middleware/requireAdmin");

const router = express.Router();

function setAdminCookie(res, token) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("admin_token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// Optional env-based default admin creation (runs safely when admins table is empty)
async function ensureEnvAdmin() {
  const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD || "";
  if (!envEmail || !envPass) return;

  const [rows] = await db.query(
    "SELECT id FROM admins WHERE LOWER(TRIM(email)) = ?",
    [envEmail]
  );
  if (rows.length > 0) return;

  const hash = await bcrypt.hash(String(envPass), 12);
  await db.query(
    "INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, 'admin')",
    ["Administrator", envEmail, hash]
  );
}

// Check if at least one admin account exists
router.get("/status", async (req, res) => {
  try {
    await ensureEnvAdmin();
    const [rows] = await db.query("SELECT COUNT(*) AS count FROM admins");
    const count = Number(rows[0]?.count || 0);
    res.json({ hasAdmin: count > 0, count });
  } catch (err) {
    console.error("Admin status error:", err.message);
    res.status(500).json({ error: "Could not verify admin setup status." });
  }
});

// One-time setup: create the first admin account (locks automatically once any admin exists)
router.post("/setup", async (req, res) => {
  try {
    await ensureEnvAdmin();
    const [existingCount] = await db.query("SELECT COUNT(*) AS count FROM admins");
    if (Number(existingCount[0]?.count || 0) > 0) {
      return res.status(403).json({
        error: "An admin account already exists. Please sign in.",
      });
    }

    const { name, email, password } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required." });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters long." });
    }

    const hash = await bcrypt.hash(String(password), 12);
    const [result] = await db.query(
      "INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, 'admin')",
      [cleanName, cleanEmail, hash]
    );

    const admin = {
      id: result.insertId,
      name: cleanName,
      email: cleanEmail,
      role: "admin",
    };
    const token = signAdminToken(admin);
    setAdminCookie(res, token);

    res.status(201).json({ message: "Admin account created.", token, admin });
  } catch (err) {
    console.error("Admin setup error:", err.message);
    res.status(500).json({ error: "Failed to create admin account." });
  }
});

// Admin Login
router.post("/login", async (req, res) => {
  try {
    await ensureEnvAdmin();
    const { email, password } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const [rows] = await db.query(
      "SELECT id, name, email, password, role FROM admins WHERE LOWER(TRIM(email)) = ?",
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const row = rows[0];
    const match = await bcrypt.compare(String(password), row.password);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const admin = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: "admin",
    };
    const token = signAdminToken(admin);
    setAdminCookie(res, token);

    res.json({ message: "Login successful.", token, admin });
  } catch (err) {
    console.error("Admin login error:", err.message);
    res.status(500).json({ error: "Admin login failed." });
  }
});

// Current authenticated admin
router.get("/me", requireAdmin, (req, res) => {
  res.json({ authenticated: true, admin: req.admin });
});

// Logout
router.post("/logout", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("admin_token", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
  });
  res.json({ message: "Signed out successfully." });
});

// List admin accounts (protected)
router.get("/admins", requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, role, created_at FROM admins ORDER BY created_at ASC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add another admin account (protected)
router.post("/admins", requireAdmin, async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required." });
    }
    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters long." });
    }

    const [dup] = await db.query(
      "SELECT id FROM admins WHERE LOWER(TRIM(email)) = ?",
      [cleanEmail]
    );
    if (dup.length > 0) {
      return res
        .status(409)
        .json({ error: "An admin account with this email already exists." });
    }

    const hash = await bcrypt.hash(String(password), 12);
    const [result] = await db.query(
      "INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, 'admin')",
      [cleanName, cleanEmail, hash]
    );

    res.status(201).json({
      message: "Admin account created.",
      admin: {
        id: result.insertId,
        name: cleanName,
        email: cleanEmail,
        role: "admin",
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete another admin account (protected; cannot delete yourself)
router.delete("/admins/:id", requireAdmin, async (req, res) => {
  try {
    if (Number(req.params.id) === Number(req.admin.id)) {
      return res
        .status(400)
        .json({ error: "You cannot delete your own active admin account." });
    }
    const [result] = await db.query("DELETE FROM admins WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Admin account not found." });
    }
    res.json({ message: "Admin account deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
