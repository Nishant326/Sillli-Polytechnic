const express = require("express");
const path = require("node:path");
const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../middleware/requireAdmin");
const { requireAuthOrAdmin } = require("../middleware/isAuth");

// Local image and PDF elements cannot attach a Bearer header. Issue short-lived
// links only for file fields returned by authenticated portal endpoints.
const mediaFields = new Set([
  "pdf_path", "file_path", "poster_path", "banner_path", "cover_path",
  "photo_path", "display_cover",
]);

function signMedia(key, value) {
  if (!mediaFields.has(key) || typeof value !== "string" || !value.startsWith("/uploads/")) {
    return value;
  }
  const ticket = jwt.sign({ file: value.slice("/uploads/".length) }, getJwtSecret(), {
    audience: "portal-media", expiresIn: "15m",
  });
  return value + "?ticket=" + ticket;
}

function serveUpload(req, res, next) {
  const file = req.params[0];
  res.set("Cache-Control", "private, no-store");
  function send() {
    res.sendFile(file, { root: path.join(__dirname, "..", "uploads"), dotfiles: "deny" },
      (err) => { if (err) next(err); });
  }
  if (req.query.ticket) {
    try {
      const ticket = jwt.verify(req.query.ticket, getJwtSecret(), { audience: "portal-media" });
      if (ticket.file === file) return send();
    } catch {
      // An active session may still access the file after the link expires.
    }
  }
  return requireAuthOrAdmin(req, res, send);
}

module.exports = function portal(db, modules) {
  const router = express.Router();
  router.get("/public/updates", async (_req, res) => {
    try {
      const [[notices], [events]] = await Promise.all([
        db.query("SELECT id, title, created_at FROM notices ORDER BY created_at DESC LIMIT 3"),
        db.query("SELECT id, title, event_date FROM events ORDER BY is_featured DESC, event_date DESC LIMIT 3"),
      ]);
      res.json({ notices, events });
    } catch (err) {
      console.error("Campus preview unavailable", err.message);
      res.status(503).json({ error: "Campus updates unavailable" });
    }
  });
  router.get(/^\/uploads\/(.+)/, serveUpload);
  for (const [route, handlers] of Object.entries(modules)) {
    router.use("/" + route, requireAuthOrAdmin, (_req, res, next) => {
      res.set("Cache-Control", "private, no-store");
      if (_req.method === "GET") {
        res.json = (data) => res.type("json").send(JSON.stringify(data, signMedia));
      }
      next();
    }, handlers);
  }
  return router;
};
