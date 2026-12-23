const express = require("express");
const router = express.Router();
const db = require("../DbConfig/db");
const createImageUploader = require("../upload/mediaUpload");
const { persistUploadedFile } = require("../upload/storageHelper");
const { requireAdmin } = require("../middleware/requireAdmin");

const upload = createImageUploader("gallery", "photo");

// GET /gallery/albums
router.get("/albums", async (req, res) => {
  try {
    const { category, search } = req.query;
    const where = [];
    const params = [];

    if (category && category !== "All") {
      where.push("a.category = ?");
      params.push(category);
    }
    if (search && search.trim()) {
      where.push("(a.title LIKE ? OR a.description LIKE ?)");
      const like = `%${search.trim()}%`;
      params.push(like, like);
    }

    const sql = `
      SELECT a.*,
        (SELECT COUNT(*) FROM gallery_photos p WHERE p.album_id = a.id) AS photo_count,
        COALESCE(a.cover_path, (SELECT p2.file_path FROM gallery_photos p2 WHERE p2.album_id = a.id ORDER BY p2.created_at DESC LIMIT 1)) AS display_cover
      FROM gallery_albums a
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY a.event_date DESC, a.created_at DESC
    `;

    const [rows] = await db.query(sql, params);
    res.status(200).json(rows);
  } catch (err) {
    console.error("Gallery albums GET error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /gallery/albums/:id
router.get("/albums/:id", async (req, res) => {
  try {
    const [albums] = await db.query(
      "SELECT * FROM gallery_albums WHERE id = ?",
      [req.params.id]
    );
    if (albums.length === 0) {
      return res.status(404).json({ message: "Album not found" });
    }
    const [photos] = await db.query(
      "SELECT * FROM gallery_photos WHERE album_id = ? ORDER BY photo_date DESC, created_at DESC",
      [req.params.id]
    );
    res.status(200).json({ album: albums[0], photos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /gallery/albums
router.post("/albums", requireAdmin, upload.single("cover"), async (req, res) => {
  try {
    const {
      title,
      category = "Other College Activities",
      description = "",
      event_id = null,
      event_date = null,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Album title is required." });
    }

    const coverPath = req.file
      ? (
          await persistUploadedFile(req.file, {
            folder: "gallery/albums",
            localFolder: "gallery",
          })
        ).url
      : null;
    const [result] = await db.query(
      `INSERT INTO gallery_albums (title, category, description, event_id, event_date, cover_path)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        category.trim(),
        description.trim(),
        event_id ? Number(event_id) : null,
        event_date || null,
        coverPath,
      ]
    );

    res.status(201).json({
      message: "Album created successfully",
      id: result.insertId,
    });
  } catch (err) {
    console.error("Album POST error:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /gallery/albums/:id
router.delete("/albums/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM gallery_albums WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Album not found" });
    }
    res.status(200).json({ message: "Album deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /gallery/photos (supports ?category=&album_id=&search=)
router.get("/photos", async (req, res) => {
  try {
    const { category, album_id, search } = req.query;
    const where = [];
    const params = [];

    if (category && category !== "All") {
      where.push("p.category = ?");
      params.push(category);
    }
    if (album_id) {
      where.push("p.album_id = ?");
      params.push(Number(album_id));
    }
    if (search && search.trim()) {
      where.push("(p.caption LIKE ? OR p.category LIKE ? OR a.title LIKE ?)");
      const like = `%${search.trim()}%`;
      params.push(like, like, like);
    }

    const sql = `
      SELECT p.*, a.title AS album_title
      FROM gallery_photos p
      LEFT JOIN gallery_albums a ON p.album_id = a.id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY p.photo_date DESC, p.created_at DESC
    `;

    const [rows] = await db.query(sql, params);
    res.status(200).json(rows);
  } catch (err) {
    console.error("Gallery photos GET error:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /gallery/photos (supports up to 10 photos in "photos" field or single "photo")
router.post("/photos", requireAdmin, upload.array("photos", 12), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: "Please upload at least one image." });
    }

    const {
      album_id = null,
      category = "Other College Activities",
      caption = "",
      photo_date = null,
    } = req.body;

    const inserted = [];
    for (const file of files) {
      const { url: filePath } = await persistUploadedFile(file, {
        folder: "gallery/photos",
        localFolder: "gallery",
      });
      const [result] = await db.query(
        `INSERT INTO gallery_photos (album_id, category, caption, photo_date, file_path)
         VALUES (?, ?, ?, ?, ?)`,
        [
          album_id ? Number(album_id) : null,
          category.trim(),
          caption.trim(),
          photo_date || null,
          filePath,
        ]
      );
      inserted.push(result.insertId);
    }

    res.status(201).json({
      message: `${inserted.length} photo(s) uploaded successfully`,
      ids: inserted,
    });
  } catch (err) {
    console.error("Gallery photos POST error:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /gallery/photos/:id
router.delete("/photos/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM gallery_photos WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Photo not found" });
    }
    res.status(200).json({ message: "Photo deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
