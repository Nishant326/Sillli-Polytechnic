const express = require("express");
const router = express.Router();
const db = require("../DbConfig/db");
const createImageUploader = require("../upload/mediaUpload");
const { persistUploadedFile } = require("../upload/storageHelper");
const jwt = require("jsonwebtoken");
const {
  requireAdmin,
  extractAdminToken,
  getJwtSecret,
} = require("../middleware/requireAdmin");

const upload = createImageUploader("alumni", "alumni");
const VALID_STATUSES = ["Pending", "Approved", "Rejected"];

// GET /alumni (defaults to Approved only for public; pass ?status=all for admin)
router.get("/", async (req, res) => {
  try {
    const { branch, year, company, search } = req.query;
    const status = req.admin ? (req.query.status || "Approved") : "Approved";
    const where = [];
    const params = [];

    if (status && status !== "all" && VALID_STATUSES.includes(status)) {
      where.push("status = ?");
      params.push(status);
    }
    if (branch && branch !== "All") {
      where.push("branch = ?");
      params.push(branch);
    }
    if (year && year !== "All") {
      where.push("graduation_year = ?");
      params.push(Number(year));
    }
    if (company && company !== "All") {
      where.push("company = ?");
      params.push(company);
    }
    if (search && search.trim()) {
      where.push(
        "(name LIKE ? OR company LIKE ? OR job_role LIKE ? OR location LIKE ?)"
      );
      const like = `%${search.trim()}%`;
      params.push(like, like, like, like);
    }

    const sql = `SELECT * FROM alumni ${
      where.length ? `WHERE ${where.join(" AND ")}` : ""
    } ORDER BY is_featured DESC, graduation_year DESC, created_at DESC`;

    const [rows] = await db.query(sql, params);
    res.status(200).json(rows);
  } catch (err) {
    console.error("Alumni GET error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /alumni/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM alumni WHERE id = ?", [
      req.params.id,
    ]);
    if (!rows.length || (!req.admin && rows[0].status !== "Approved")) {
      return res.status(404).json({ message: "Alumni profile not found" });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /alumni (admin creates Approved; student submissions pass status="Pending")
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const {
      name,
      graduation_year,
      branch,
      company = "",
      job_role = "",
      location = "",
      bio = "",
      achievements = "",
      linkedin_url = "",
      is_featured = false,
      status = "Approved",
    } = req.body;

    if (!name || !graduation_year || !branch) {
      return res.status(400).json({
        error: "Name, graduation year, and branch are required.",
      });
    }

    // Only authenticated admins can bypass Pending approval
    let isAdminRequest = false;
    try {
      const token = extractAdminToken(req);
      if (token) {
        const decoded = jwt.verify(token, getJwtSecret());
        isAdminRequest = Boolean(decoded && decoded.scope === "admin");
      }
    } catch {
      isAdminRequest = false;
    }

    const safeStatus = isAdminRequest && VALID_STATUSES.includes(status)
      ? status
      : "Pending";
    const featuredFlag =
      is_featured === "true" || is_featured === true || is_featured === "1";
    const photoPath = req.file
      ? (
          await persistUploadedFile(req.file, {
            folder: "alumni",
            localFolder: "alumni",
          })
        ).url
      : null;

    const [result] = await db.query(
      `INSERT INTO alumni
       (name, graduation_year, branch, company, job_role, location, bio, achievements, photo_path, linkedin_url, is_featured, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        Number(graduation_year),
        branch.trim(),
        company.trim(),
        job_role.trim(),
        location.trim(),
        bio.trim(),
        achievements.trim(),
        photoPath,
        linkedin_url.trim(),
        featuredFlag,
        safeStatus,
      ]
    );

    res.status(201).json({
      message:
        safeStatus === "Pending"
          ? "Profile submitted for admin approval."
          : "Alumni profile created successfully.",
      id: result.insertId,
    });
  } catch (err) {
    console.error("Alumni POST error:", err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /alumni/:id
router.put("/:id", requireAdmin, upload.single("photo"), async (req, res) => {
  try {
    const [existingRows] = await db.query("SELECT * FROM alumni WHERE id = ?", [
      req.params.id,
    ]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: "Alumni profile not found" });
    }
    const existing = existingRows[0];

    const {
      name = existing.name,
      graduation_year = existing.graduation_year,
      branch = existing.branch,
      company = existing.company,
      job_role = existing.job_role,
      location = existing.location,
      bio = existing.bio,
      achievements = existing.achievements,
      linkedin_url = existing.linkedin_url,
      is_featured,
      status = existing.status,
    } = req.body;

    const safeStatus = VALID_STATUSES.includes(status) ? status : existing.status;
    const featuredFlag =
      is_featured === undefined
        ? existing.is_featured
        : is_featured === "true" || is_featured === true || is_featured === "1";
    const photoPath = req.file
      ? (
          await persistUploadedFile(req.file, {
            folder: "alumni",
            localFolder: "alumni",
          })
        ).url
      : existing.photo_path;

    await db.query(
      `UPDATE alumni
       SET name = ?, graduation_year = ?, branch = ?, company = ?, job_role = ?,
           location = ?, bio = ?, achievements = ?, photo_path = ?, linkedin_url = ?,
           is_featured = ?, status = ?
       WHERE id = ?`,
      [
        String(name).trim(),
        Number(graduation_year),
        String(branch).trim(),
        String(company || "").trim(),
        String(job_role || "").trim(),
        String(location || "").trim(),
        String(bio || "").trim(),
        String(achievements || "").trim(),
        photoPath,
        String(linkedin_url || "").trim(),
        featuredFlag,
        safeStatus,
        req.params.id,
      ]
    );

    res.status(200).json({ message: "Alumni profile updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /alumni/:id/status
router.patch("/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status value." });
    }
    const [result] = await db.query(
      "UPDATE alumni SET status = ? WHERE id = ?",
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Alumni profile not found" });
    }
    res.status(200).json({ message: `Alumni profile marked ${status}.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /alumni/:id
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM alumni WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Alumni profile not found" });
    }
    res.status(200).json({ message: "Alumni profile deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
