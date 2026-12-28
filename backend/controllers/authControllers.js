require("dotenv").config();
const jwt = require("jsonwebtoken");
const db = require("../DbConfig/db");
const { verifyPassword } = require("../utils/password");
const { getJwtSecret } = require("../middleware/requireAdmin");

exports.loginStudent = async (req, res) => {
  try {
    const { roll_no, password } = req.body || {};

    if (!roll_no || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const [rows] = await db.query(
      `SELECT id, roll_no, name, email, branch, semester, dob, class_id, password, is_activated
       FROM students WHERE TRIM(roll_no) = ? LIMIT 1`,
      [String(roll_no).trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Student not found" });
    }

    const student = rows[0];
    const match = await verifyPassword(password, student.password);
    if (!match) {
      return res.status(401).json({ message: "Invalid password" });
    }

    if (!student.is_activated) {
      return res.status(403).json({
        firstLogin: true,
        message: "Account not activated",
        studentId: student.id,
      });
    }

    const token = jwt.sign(
      { id: student.id, roll_no: student.roll_no, scope: "student" },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
