const jwt = require("jsonwebtoken");

function getJwtSecret() {
  return (
    process.env.JWT_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.SECRET ||
    "insecure-dev-jwt-fallback-change-me"
  );
}

function parseCookies(cookieHeader = "") {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  });
  return cookies;
}

function extractAdminToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie || "");
  return cookies.admin_token || null;
}

function requireAdmin(req, res, next) {
  return verifyStaff(req, res, next, false);
}

function requireStaff(req, res, next) {
  return verifyStaff(req, res, next, true);
}

function verifyStaff(req, res, next, allowTeacher) {
  const token = extractAdminToken(req);
  if (!token) {
    return res.status(401).json({ error: "Admin authentication required." });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || (decoded.scope !== "admin" && !(allowTeacher && decoded.scope === "teacher"))) {
      return res.status(403).json({ error: "Invalid admin credentials." });
    }
    req.admin = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.scope,
    };
    return next();
  } catch {
    return res.status(401).json({ error: "Admin session expired or invalid." });
  }
}

function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      scope: admin.role === "teacher" ? "teacher" : "admin",
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

module.exports = {
  requireAdmin,
  requireStaff,
  signAdminToken,
  extractAdminToken,
  getJwtSecret,
};
