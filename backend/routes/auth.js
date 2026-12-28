const express = require("express");
const passport = require("passport");
const db = require("../DbConfig/db");
const { hashPassword } = require("../utils/password");
const { requireAuth, signStudentToken } = require("../middleware/isAuth");

const router = express.Router();

function normalizeDob(dob) {
  if (!dob) return null;
  const raw = String(dob).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString().slice(0, 10);
}

router.post("/activate", async (req, res) => {
  try {
    const { roll_no, email, dob, password } = req.body || {};

    const cleanRollNo = String(roll_no || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const normalizedDob = normalizeDob(dob);

    if (!cleanRollNo || !cleanEmail || !normalizedDob || !password) {
      return res.status(400).json({
        message: "Roll number, email, valid date of birth, and password are required.",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const [rows] = await db.query(
      `SELECT id, roll_no, email, is_activated FROM students
       WHERE TRIM(roll_no) = ?
         AND LOWER(TRIM(email)) = ?
         AND DATE(dob) = ?
       LIMIT 1`,
      [cleanRollNo, cleanEmail, normalizedDob]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        message:
          "Details not matched. Please verify your Roll Number, Registered Email, and Date of Birth.",
      });
    }

    const student = rows[0];
    const hash = await hashPassword(password);

    await db.query(
      "UPDATE students SET password = ?, is_activated = true WHERE id = ?",
      [hash, student.id]
    );

    return res.status(200).json({ message: "Account activated successfully." });
  } catch (err) {
    console.error("Activation error:", err.message);
    return res.status(500).json({
      message: "Could not activate account. Please try again later.",
    });
  }
});

router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      return res.status(401).json({
        message: info?.message || "Login failed",
      });
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);

      const safeUser = {
        id: user.id,
        roll_no: user.roll_no,
        branch: user.branch,
        name: user.name,
        email: user.email,
        class_id: user.class_id,
        dob: user.dob,
        semester: user.semester,
      };
      const token = signStudentToken(safeUser);

      return res.json({
        message: "Login successful",
        token,
        user: safeUser,
      });
    });
  })(req, res, next);
});

router.get("/me", requireAuth, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      id: req.user.id,
      roll_no: req.user.roll_no,
      branch: req.user.branch,
      name: req.user.name,
      email: req.user.email,
      class_id: req.user.class_id,
      dob: req.user.dob,
      semester: req.user.semester,
    },
  });
});

router.post("/logout", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: "Logout failed" });
    }

    if (req.session) {
      req.session.destroy(() => {
        res.clearCookie("connect.sid", {
          httpOnly: true,
          secure: isProd,
          sameSite: isProd ? "none" : "lax",
        });
        res.json({ message: "Logged out successfully" });
      });
    } else {
      res.json({ message: "Logged out successfully" });
    }
  });
});

module.exports = router;
