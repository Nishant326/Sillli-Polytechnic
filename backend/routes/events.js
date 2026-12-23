const express = require("express");
const router = express.Router();
const db = require("../DbConfig/db");
const createImageUploader = require("../upload/mediaUpload");
const { persistUploadedFile } = require("../upload/storageHelper");
const { requireAdmin } = require("../middleware/requireAdmin");

const upload = createImageUploader("events", "event");

const VALID_STATUSES = ["Upcoming", "Ongoing", "Completed"];

// GET /events (supports ?status=&category=&search=)
router.get("/", async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const where = [];
    const params = [];

    if (status && VALID_STATUSES.includes(status)) {
      where.push("status = ?");
      params.push(status);
    }
    if (category && category !== "All") {
      where.push("category = ?");
      params.push(category);
    }
    if (search && search.trim()) {
      where.push("(title LIKE ? OR description LIKE ? OR venue LIKE ?)");
      const like = `%${search.trim()}%`;
      params.push(like, like, like);
    }

    const sql = `SELECT * FROM events ${
      where.length ? `WHERE ${where.join(" AND ")}` : ""
    } ORDER BY is_featured DESC, event_date DESC, created_at DESC`;

    const [rows] = await db.query(sql, params);
    res.status(200).json(rows);
  } catch (err) {
    console.error("Events GET error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /events/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM events WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }
    const [albums] = await db.query(
      "SELECT * FROM gallery_albums WHERE event_id = ? ORDER BY created_at DESC",
      [req.params.id]
    );
    res.status(200).json({ ...rows[0], albums });
  } catch (err) {
    console.error("Event detail error:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /events
router.post(
  "/",
  requireAdmin,
  upload.fields([
    { name: "poster", maxCount: 1 },
    { name: "banner", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        title,
        category = "Technical",
        description = "",
        event_date,
        event_time = "",
        venue = "",
        status = "Upcoming",
        registration_url = "",
        is_featured = false,
      } = req.body;

      if (!title || !event_date) {
        return res
          .status(400)
          .json({ error: "Title and event date are required." });
      }

      const safeStatus = VALID_STATUSES.includes(status) ? status : "Upcoming";
      const posterFile = req.files?.poster?.[0];
      const bannerFile = req.files?.banner?.[0];
      const posterPath = posterFile
        ? (
            await persistUploadedFile(posterFile, {
              folder: "events",
              localFolder: "events",
            })
          ).url
        : null;
      const bannerPath = bannerFile
        ? (
            await persistUploadedFile(bannerFile, {
              folder: "events",
              localFolder: "events",
            })
          ).url
        : null;
      const featuredFlag = is_featured === "true" || is_featured === true || is_featured === "1";

      const [result] = await db.query(
        `INSERT INTO events
         (title, category, description, event_date, event_time, venue, status, registration_url, poster_path, banner_path, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          title.trim(),
          category.trim(),
          description.trim(),
          event_date,
          event_time.trim(),
          venue.trim(),
          safeStatus,
          registration_url.trim(),
          posterPath,
          bannerPath,
          featuredFlag,
        ]
      );

      res.status(201).json({
        message: "Event created successfully",
        id: result.insertId,
      });
    } catch (err) {
      console.error("Event POST error:", err);
      res.status(500).json({ error: err.message });
    }
  }
);

// PUT /events/:id
router.put(
  "/:id",
  requireAdmin,
  upload.fields([
    { name: "poster", maxCount: 1 },
    { name: "banner", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const [existingRows] = await db.query("SELECT * FROM events WHERE id = ?", [
        req.params.id,
      ]);
      if (existingRows.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }
      const existing = existingRows[0];

      const {
        title = existing.title,
        category = existing.category,
        description = existing.description,
        event_date = existing.event_date,
        event_time = existing.event_time,
        venue = existing.venue,
        status = existing.status,
        registration_url = existing.registration_url,
        is_featured,
      } = req.body;

      const safeStatus = VALID_STATUSES.includes(status)
        ? status
        : existing.status;

      const posterFile = req.files?.poster?.[0];
      const bannerFile = req.files?.banner?.[0];
      const posterPath = posterFile
        ? (
            await persistUploadedFile(posterFile, {
              folder: "events",
              localFolder: "events",
            })
          ).url
        : existing.poster_path;
      const bannerPath = bannerFile
        ? (
            await persistUploadedFile(bannerFile, {
              folder: "events",
              localFolder: "events",
            })
          ).url
        : existing.banner_path;

      const featuredFlag =
        is_featured === undefined
          ? existing.is_featured
          : is_featured === "true" || is_featured === true || is_featured === "1";

      await db.query(
        `UPDATE events
         SET title = ?, category = ?, description = ?, event_date = ?, event_time = ?,
             venue = ?, status = ?, registration_url = ?, poster_path = ?, banner_path = ?, is_featured = ?
         WHERE id = ?`,
        [
          String(title).trim(),
          String(category).trim(),
          String(description || "").trim(),
          event_date,
          String(event_time || "").trim(),
          String(venue || "").trim(),
          safeStatus,
          String(registration_url || "").trim(),
          posterPath,
          bannerPath,
          featuredFlag,
          req.params.id,
        ]
      );

      res.status(200).json({ message: "Event updated successfully" });
    } catch (err) {
      console.error("Event PUT error:", err);
      res.status(500).json({ error: err.message });
    }
  }
);

// PATCH /events/:id/status
router.patch("/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid event status." });
    }
    const [result] = await db.query("UPDATE events SET status = ? WHERE id = ?", [
      status,
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.status(200).json({ message: "Event status updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /events/:id
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM events WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
