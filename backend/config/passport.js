const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcryptjs");
const db = require("../DbConfig/db");

passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const [rows] = await db.query(
          "SELECT * FROM students WHERE email = ?",
          [email]
        );

        if (rows.length === 0) {
          return done(null, false, { message: "User not found" });
        }

        const student = rows[0];

        if (!student.is_activated) {
          return done(null, false, { message: "Account not activated" });
        }

        const match = await bcrypt.compare(password, student.password);

        if (!match) {
          return done(null, false, { message: "Wrong password" });
        }

        return done(null, student);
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
    const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [id]);
    done(null, rows[0] || false);
  } catch (err) {
    done(err);
  }
});
