const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const db = require("../DbConfig/db");
const { verifyPassword } = require("../utils/password");

passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const cleanEmail = String(email || "").trim().toLowerCase();
        const [rows] = await db.query(
          `SELECT id, roll_no, name, email, branch, semester, dob, class_id, password, is_activated
           FROM students
           WHERE LOWER(TRIM(email)) = ?
           LIMIT 1`,
          [cleanEmail]
        );

        if (rows.length === 0) {
          return done(null, false, { message: "User not found" });
        }

        const student = rows[0];

        if (!student.is_activated) {
          return done(null, false, { message: "Account not activated" });
        }

        const match = await verifyPassword(password, student.password);
        if (!match) {
          return done(null, false, { message: "Wrong password" });
        }

        // Never attach password hash to session user object
        const safeUser = {
          id: student.id,
          roll_no: student.roll_no,
          name: student.name,
          email: student.email,
          branch: student.branch,
          semester: student.semester,
          dob: student.dob,
          class_id: student.class_id,
          is_activated: student.is_activated,
        };

        return done(null, safeUser);
      } catch (err) {
        return done(err);
      }
    }
  )
);

passport.serializeUser((student, done) => {
  done(null, student.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const [rows] = await db.query(
      `SELECT id, roll_no, name, email, branch, semester, dob, class_id, is_activated
       FROM students
       WHERE id = ?
       LIMIT 1`,
      [id]
    );
    done(null, rows[0] || false);
  } catch (err) {
    done(err);
  }
});
