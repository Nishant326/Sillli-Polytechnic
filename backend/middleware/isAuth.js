const jwt = require("jsonwebtoken");
const { extractAdminToken, getJwtSecret } = require("./requireAdmin");

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  return null;
}

function signStudentToken(student) {
  return jwt.sign(
    {
      id: student.id,
      roll_no: student.roll_no,
      email: student.email,
      branch: student.branch,
      name: student.name,
      semester: student.semester,
      class_id: student.class_id,
      dob: student.dob,
      scope: "student",
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

/**
 * Verifies an authenticated student via Passport session OR signed student Bearer JWT.
 * Supports concurrent multi-student traffic and strict browsers blocking 3rd-party cookies.
 */
function requireAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated() && req.user) {
    return next();
  }

  const token = extractBearerToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      if (decoded && decoded.scope === "student") {
        req.user = {
          id: decoded.id,
          roll_no: decoded.roll_no,
          email: decoded.email,
          branch: decoded.branch,
          name: decoded.name,
          semester: decoded.semester,
          class_id: decoded.class_id,
          dob: decoded.dob,
        };
        return next();
      }
    } catch {
      return res.status(401).json({ error: "Session expired or invalid." });
    }
  }

  return res.status(401).json({ error: "Unauthorized. Please sign in." });
}

/**
 * Allows either an authenticated student OR an authenticated admin.
 */
function requireAuthOrAdmin(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated() && req.user) {
    return next();
  }

  const adminToken = extractAdminToken(req);
  if (adminToken) {
    try {
      const decoded = jwt.verify(adminToken, getJwtSecret());
      if (decoded && decoded.scope === "admin") {
        req.admin = decoded;
        return next();
      }
    } catch {
      // Fall through to student token check
    }
  }

  const bearerToken = extractBearerToken(req);
  if (bearerToken) {
    try {
      const decoded = jwt.verify(bearerToken, getJwtSecret());
      if (decoded && decoded.scope === "student") {
        req.user = decoded;
        return next();
      }
    } catch {
      return res.status(401).json({ error: "Session expired or invalid." });
    }
  }

  return res.status(401).json({ error: "Authentication required." });
}

// Default export preserved for backwards compatibility
module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.requireAuthOrAdmin = requireAuthOrAdmin;
module.exports.signStudentToken = signStudentToken;
