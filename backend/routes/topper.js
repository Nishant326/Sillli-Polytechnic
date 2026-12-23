const express = require("express");
const router = express.Router();
const upload = require("../upload/topperupload");
const { persistUploadedFile } = require("../upload/storageHelper");
const { requireAdmin } = require("../middleware/requireAdmin");
const db = require("../DbConfig/db");

// Helper: check if academic_year column exists
async function hasAcademicYearColumn() {
  try {
    const [cols] = await db.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'toppers' AND COLUMN_NAME = 'academic_year'`
    );
    return cols.length > 0;
  } catch {
    return false;
  }
}

// ROUTE: Create New Topper (with uniqueness check inside academic group)
router.post("/", requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const {
      name,
      branch,
      semester,
      rankNum,
      year,
      academic_year,
      percentage,
    } = req.body;

    if (!name || !branch || !semester || !rankNum || !year || !percentage) {
      return res.status(400).json({
        error: "All fields (name, branch, semester, rank, year, percentage) are required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Topper photo not uploaded." });
    }

    const cleanBranch = branch.trim();
    const semNum = Number(semester);
    const rankValue = Number(rankNum);
    const yearValue = Number(year);
    const pctValue = Number(percentage);
    const acadYear = academic_year ? String(academic_year).trim() : null;
    const withAcadYear = await hasAcademicYearColumn();

    // Validate unique rank within academic group (year/academic_year + semester + branch)
    let dupSql = `SELECT id FROM toppers WHERE branch = ? AND semester = ? AND rankNum = ? AND year = ?`;
    let dupParams = [cleanBranch, semNum, rankValue, yearValue];
    if (withAcadYear && acadYear) {
      dupSql = `SELECT id FROM toppers WHERE branch = ? AND semester = ? AND rankNum = ? AND (academic_year = ? OR (academic_year IS NULL AND year = ?))`;
      dupParams = [cleanBranch, semNum, rankValue, acadYear, yearValue];
    }
    const [existing] = await db.query(dupSql, dupParams);
    if (existing.length > 0) {
      return res.status(409).json({
        error: `Rank ${rankValue} already exists for ${cleanBranch} Semester ${semNum} (${acadYear || yearValue}).`,
      });
    }

    const { url: filePath } = await persistUploadedFile(req.file, {
      folder: "toppers",
      localFolder: "toppers",
      isPdf: false,
    });

    if (withAcadYear) {
      await db.query(
        `INSERT INTO toppers
         (name, branch, semester, rankNum, year, academic_year, file_path, percentage)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name.trim(),
          cleanBranch,
          semNum,
          rankValue,
          yearValue,
          acadYear,
          filePath,
          pctValue,
        ]
      );
    } else {
      await db.query(
        `INSERT INTO toppers
         (name, branch, semester, rankNum, year, file_path, percentage)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          name.trim(),
          cleanBranch,
          semNum,
          rankValue,
          yearValue,
          filePath,
          pctValue,
        ]
      );
    }

    res.status(201).json({ message: "Topper added successfully" });
  } catch (err) {
    console.error("Topper Upload Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ROUTE: Get Toppers (optional ?branch=&semester=&year=&academic_year=)
router.get("/", async (req, res) => {
  try {
    const { branch, semester, year, academic_year } = req.query;
    const withAcadYear = await hasAcademicYearColumn();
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
    if (year && year !== "All") {
      where.push("year = ?");
      params.push(Number(year));
    }
    if (withAcadYear && academic_year && academic_year !== "All") {
      where.push("academic_year = ?");
      params.push(academic_year);
    }

    const sql = `SELECT * FROM toppers ${
      where.length ? `WHERE ${where.join(" AND ")}` : ""
    } ORDER BY year DESC, semester ASC, rankNum ASC, created_at DESC`;

    const [rows] = await db.query(sql, params);
    res.status(200).json(rows);
  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ROUTE: Update Topper
router.put("/:id", requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const [existingRows] = await db.query("SELECT * FROM toppers WHERE id = ?", [
      req.params.id,
    ]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: "Topper not found" });
    }
    const current = existingRows[0];
    const withAcadYear = await hasAcademicYearColumn();

    const name = (req.body.name ?? current.name).trim();
    const branch = (req.body.branch ?? current.branch).trim();
    const semester = Number(req.body.semester ?? current.semester);
    const rankNum = Number(req.body.rankNum ?? current.rankNum);
    const year = Number(req.body.year ?? current.year);
    const percentage = Number(req.body.percentage ?? current.percentage);
    const academic_year =
      req.body.academic_year !== undefined
        ? String(req.body.academic_year).trim() || null
        : current.academic_year || null;
    const filePath = req.file
      ? (
          await persistUploadedFile(req.file, {
            folder: "toppers",
            localFolder: "toppers",
            isPdf: false,
          })
        ).url
      : current.file_path;

    // Duplicate check excluding current row
    let dupSql = `SELECT id FROM toppers WHERE branch = ? AND semester = ? AND rankNum = ? AND year = ? AND id <> ?`;
    let dupParams = [branch, semester, rankNum, year, req.params.id];
    if (withAcadYear && academic_year) {
      dupSql = `SELECT id FROM toppers WHERE branch = ? AND semester = ? AND rankNum = ? AND academic_year = ? AND id <> ?`;
      dupParams = [branch, semester, rankNum, academic_year, req.params.id];
    }
    const [dups] = await db.query(dupSql, dupParams);
    if (dups.length > 0) {
      return res.status(409).json({
        error: `Rank ${rankNum} is already assigned in this branch/semester/year group.`,
      });
    }

    if (withAcadYear) {
      await db.query(
        `UPDATE toppers
         SET name = ?, branch = ?, semester = ?, rankNum = ?, year = ?, academic_year = ?, percentage = ?, file_path = ?
         WHERE id = ?`,
        [name, branch, semester, rankNum, year, academic_year, percentage, filePath, req.params.id]
      );
    } else {
      await db.query(
        `UPDATE toppers
         SET name = ?, branch = ?, semester = ?, rankNum = ?, year = ?, percentage = ?, file_path = ?
         WHERE id = ?`,
        [name, branch, semester, rankNum, year, percentage, filePath, req.params.id]
      );
    }

    res.status(200).json({ message: "Topper updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ROUTE: Delete Topper
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM toppers WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Topper not found" });
    }
    res.status(200).json({ message: "Topper deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
