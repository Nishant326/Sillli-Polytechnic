const router = require("express").Router();
const db = require("../DbConfig/db");
const { requireAuth } = require("../middleware/isAuth");
const { requireStaff } = require("../middleware/requireAdmin");

router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

router.get("/me", requireAuth, async (req, res) => {
  const [records] = await db.query(
    `SELECT r.semester, kind, subject, item, score, maximum
     FROM academic_records r JOIN students s ON s.id = r.student_id
     WHERE s.id = ? AND r.semester = s.semester
     ORDER BY subject, item DESC`,
    [req.user.id],
  );
  res.json(records);
});

router.use(requireStaff, async (req, res, next) => {
  const [staff] = await db.query(
    "SELECT id FROM admins WHERE id = ? AND role = ?",
    [req.admin.id, req.admin.role],
  );
  if (!staff.length)
    return res.status(403).json({ error: "Staff access revoked." });
  next();
});

const text = (value) => (typeof value === "string" ? value.trim() : "");
function validSession(item) {
  const match = /^(\d{4}-\d\d-\d\d) · P([1-9]|1[0-2])$/.exec(item);
  if (!match) return false;
  const date = new Date(match[1]);
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().startsWith(match[1]) &&
    match[1] <= today
  );
}

router.use("/sheet", (req, res, next) => {
  const input = (req.method === "GET" ? req.query : req.body) || {};
  const branch = text(input.branch);
  const semester = Number(input.semester);
  const { kind } = input;
  const subject = text(input.subject);
  const item = text(input.item);
  if (
    !branch ||
    branch.length > 50 ||
    !Number.isInteger(semester) ||
    semester < 1 ||
    semester > 8 ||
    !["attendance", "marks"].includes(kind) ||
    !subject ||
    subject.length > 80 ||
    !item ||
    item.length > 80 ||
    (kind === "attendance" && !validSession(item))
  ) {
    return res
      .status(400)
      .json({
        error: "Check the class, subject and assessment or attendance date.",
      });
  }
  res.locals.sheet = { branch, semester, kind, subject, item };
  next();
});

router.get("/sheet", async (req, res) => {
  const { branch, semester, kind, subject, item } = res.locals.sheet;
  const [rows] = await db.query(
    `SELECT s.id, s.name, s.roll_no, r.score, r.maximum FROM students s
     LEFT JOIN academic_records r ON r.student_id = s.id AND r.semester = s.semester
       AND r.kind = ? AND r.subject = ? AND r.item = ?
     WHERE s.branch = ? AND s.semester = ? ORDER BY s.roll_no`,
    [kind, subject, item, branch, semester],
  );
  res.json(rows);
});

const validNumber = (n) =>
  typeof n === "number" && /^\d{1,4}(\.\d{1,2})?$/.test(String(n));
router.post("/sheet", async (req, res) => {
  const { branch, semester, kind, subject, item } = res.locals.sheet;
  const { rows } = req.body;
  const attendance = kind === "attendance";
  const maximum = attendance ? 1 : req.body.maximum;
  if (
    !validNumber(maximum) ||
    maximum <= 0 ||
    !Array.isArray(rows) ||
    !rows.length ||
    rows.some(
      (row) =>
        !Number.isSafeInteger(row?.id) ||
        (row.score !== null &&
          (!validNumber(row.score) ||
            row.score > maximum ||
            (attendance && !Number.isInteger(row.score)))),
    ) ||
    new Set(rows.map((row) => row.id)).size !== rows.length
  ) {
    return res
      .status(400)
      .json({ error: "Check each entry and the maximum marks." });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [students] = await conn.query(
      "SELECT id FROM students WHERE branch = ? AND semester = ? AND id IN (?) FOR UPDATE",
      [branch, semester, rows.map((row) => row.id)],
    );
    if (students.length !== rows.length) {
      await conn.rollback();
      return res
        .status(409)
        .json({ error: "Class roster changed. Reload the sheet." });
    }
    const clear = rows.filter((row) => row.score === null).map((row) => row.id);
    if (clear.length) {
      await conn.query(
        `DELETE FROM academic_records WHERE student_id IN (?) AND semester = ?
        AND kind = ? AND subject = ? AND item = ?`,
        [clear, semester, kind, subject, item],
      );
    }
    const entries = rows
      .filter((row) => row.score !== null)
      .map((row) => [
        row.id,
        semester,
        kind,
        subject,
        item,
        row.score,
        maximum,
        req.admin.id,
      ]);
    if (entries.length) {
      await conn.query(
        `INSERT INTO academic_records
        (student_id, semester, kind, subject, item, score, maximum, recorded_by)
        VALUES ? ON DUPLICATE KEY UPDATE score = VALUES(score), maximum = VALUES(maximum),
        recorded_by = VALUES(recorded_by)`,
        [entries],
      );
    }
    await conn.commit();
    res.json({ saved: rows.length });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});

module.exports = router;
