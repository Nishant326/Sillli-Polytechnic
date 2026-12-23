require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");
const db = require("./DbConfig/db");

const syllabusRouter = require("./routes/Syllabus");
const noticeRouter = require("./routes/notice");
const notesRouter = require("./routes/notes");
const pyqRouter = require("./routes/pyq");
const topperRouter = require("./routes/topper");
const authRouter = require("./routes/auth");
const eventsRouter = require("./routes/events");
const galleryRouter = require("./routes/gallery");
const alumniRouter = require("./routes/alumni");
const adminAuthRouter = require("./routes/adminAuth");
const studentsAdminRouter = require("./routes/studentsAdmin");
const { requireAdmin } = require("./middleware/requireAdmin");
const initTables = require("./DbConfig/initTables");

const app = express();
const isProd = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 3000;

// Required on Render/reverse proxies so secure cookies work properly
if (isProd) {
  app.set("trust proxy", 1);
}

// Parse comma-separated allowed client origins from CLIENT_URL
const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const defaultProdOrigins = [
  "https://sillli-polytechnic.vercel.app",
  "https://sillli-polytechnic-vthh.vercel.app",
];

const allowedOrigins = Array.from(
  new Set([
    ...defaultProdOrigins,
    ...configuredOrigins,
    ...(!isProd ? ["http://localhost:5173", "http://localhost:5174"] : []),
  ])
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests, curl, health checks (no Origin header)
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);

require("./config/passport");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const sessionSecret = process.env.SESSION_SECRET || process.env.SECRET;
if (!sessionSecret) {
  console.warn(
    "WARNING: SESSION_SECRET is not set. Set SESSION_SECRET in environment variables for production."
  );
}

app.use(
  session({
    secret: sessionSecret || "insecure-dev-fallback-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// Serve legacy local uploads while preserving absolute path handling
app.get(/^\/uploads\/(.+)/, (req, res) => {
  const relativePath = req.params[0];
  const filePath = path.join(__dirname, "uploads", relativePath);

  res.sendFile(filePath, (err) => {
    if (err) {
      res.status(404).send("File not found");
    }
  });
});

app.use("/syllabus", syllabusRouter);
app.use("/notice", noticeRouter);
app.use("/notes", notesRouter);
app.use("/pyq", pyqRouter);
app.use("/topper", topperRouter);
app.use("/auth", authRouter);
app.use("/events", eventsRouter);
app.use("/gallery", galleryRouter);
app.use("/alumni", alumniRouter);
app.use("/admin-auth", adminAuthRouter);
app.use("/admin/students", studentsAdminRouter);

// Real student count for Admin Overview & Monitoring
app.get("/api/students/count", requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS count FROM students");
    res.json({ count: Number(rows[0]?.count || 0) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check endpoint for Render monitoring
app.get("/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.status(200).json({
      status: "ok",
      database: "connected",
      environment: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: "error",
      database: "disconnected",
      error: isProd ? "Database health check failed" : err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Root route
app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err.message);
  res.status(err.status || 500).json({
    error: isProd ? "Internal server error" : err.message,
  });
});

// Initialize non-destructive tables for extended modules
initTables();

// Bind to 0.0.0.0 for cloud hosts like Render
app.listen(port, "0.0.0.0", () => {
  console.log(
    `Server started on 0.0.0.0:${port} (${process.env.NODE_ENV || "development"})`
  );
});
