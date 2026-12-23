const express = require("express");
const db = require("../DbConfig/db");
const { requireAdmin } = require("../middleware/requireAdmin");

const router = express.Router();

// GET /admin/students (protected) — supports ?search=&branch=&semester=
router.get("/", requireAdmin, async (req, res) => {
  try {
    const { search, branch, semester } = req.query;
    const where = [];
    const params = [];

    if (branch && branch !== "All") {
      where.push("branch = ?");
      params.push(branch);
    }
    if (semester && semester !== "All") {
      where.push("semester = ?");
      params.push(Number(semester));
    }
    if (search && search.trim()) {
      const like = `%${search.trim()}%`;
      where.push("(name LIKE ? OR roll_no LIKE ? OR email LIKE ?)");
      params.push(like, like, like);
    }

    const sql = `
      SELECT id, name, roll_no, email, branch, semester, dob, is_activated, class_id
      FROM students
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY id DESC
    `;

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("Admin students GET error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/students (protected) — register a student record so they can activate on /activate
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { name, roll_no, email, dob, branch, semester, class_id = null } =
      req.body || {};

    const cleanName = String(name || "").trim();
    const cleanRoll = String(roll_no || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanDob = String(dob || "").trim().slice(0, 10);
    const cleanBranch = String(branch || "").trim();
    const semNum = semester ? Number(semester) : 1;

    if (!cleanName || !cleanRoll || !cleanEmail || !cleanDob || !cleanBranch) {
      return res.status(400).json({
        error: "Name, Roll Number, Email, Date of Birth, and Branch are required.",
      });
    }

    const [dup] = await db.query(
      "SELECT id FROM students WHERE TRIM(roll_no) = ? OR LOWER(TRIM(email)) = ?",
      [cleanRoll, cleanEmail]
    );
    if (dup.length > 0) {
      return res.status(409).json({
        error: "A student with this Roll Number or Email already exists.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO students (name, roll_no, email, dob, branch, semester, class_id, is_activated)
       VALUES (?, ?, ?, ?, ?, ?, ?, false)`,
      [cleanName, cleanRoll, cleanEmail, cleanDob, cleanBranch, semNum, class_id]
    );

    res.status(201).json({
      message: "Student added. They can now activate their account on the portal.",
      id: result.insertId,
    });
  } catch (err) {
    console.error("Admin students POST error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /admin/students/:id (protected)
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM students WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found." });
    }
    res.json({ message: "Student record deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
