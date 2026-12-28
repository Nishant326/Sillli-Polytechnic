const session = require("express-session");

/**
 * Lightweight MySQL-backed express-session store (zero extra packages).
 * Safely persists sessions for many concurrent students across server restarts.
 */
class MySQLSessionStore extends session.Store {
  constructor(pool, options = {}) {
    super();
    this.pool = pool;
    this.tableName = options.tableName || "user_sessions";
    this.cleanupIntervalMs = options.cleanupIntervalMs || 15 * 60 * 1000;
    this.ready = this._ensureTable();

    this.cleanupTimer = setInterval(() => {
      this.cleanupExpired().catch(() => {});
    }, this.cleanupIntervalMs);
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  async _ensureTable() {
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS \`${this.tableName}\` (
          sid VARCHAR(128) NOT NULL PRIMARY KEY,
          data MEDIUMTEXT NOT NULL,
          expires BIGINT NOT NULL,
          INDEX idx_session_expires (expires)
        )
      `);
    } catch (err) {
      console.error("Session table init warning:", err.message);
    }
  }

  _getExpires(sess) {
    if (sess?.cookie?.expires) {
      return new Date(sess.cookie.expires).getTime();
    }
    const maxAge = Number(sess?.cookie?.maxAge) || 7 * 24 * 60 * 60 * 1000;
    return Date.now() + maxAge;
  }

  get(sid, callback) {
    this.ready
      .then(() =>
        this.pool.query(
          `SELECT data, expires FROM \`${this.tableName}\` WHERE sid = ? LIMIT 1`,
          [sid]
        )
      )
      .then(([rows]) => {
        if (!rows || rows.length === 0) return callback(null, null);
        const row = rows[0];
        if (Number(row.expires) < Date.now()) {
          this.destroy(sid, () => {});
          return callback(null, null);
        }
        return callback(null, JSON.parse(row.data));
      })
      .catch((err) => callback(err));
  }

  set(sid, sess, callback) {
    const data = JSON.stringify(sess);
    const expires = this._getExpires(sess);

    this.ready
      .then(() =>
        this.pool.query(
          `INSERT INTO \`${this.tableName}\` (sid, data, expires)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE data = VALUES(data), expires = VALUES(expires)`,
          [sid, data, expires]
        )
      )
      .then(() => callback && callback(null))
      .catch((err) => callback && callback(err));
  }

  destroy(sid, callback) {
    this.ready
      .then(() =>
        this.pool.query(`DELETE FROM \`${this.tableName}\` WHERE sid = ?`, [sid])
      )
      .then(() => callback && callback(null))
      .catch((err) => callback && callback(err));
  }

  touch(sid, sess, callback) {
    const expires = this._getExpires(sess);
    this.ready
      .then(() =>
        this.pool.query(
          `UPDATE \`${this.tableName}\` SET expires = ? WHERE sid = ?`,
          [expires, sid]
        )
      )
      .then(() => callback && callback(null))
      .catch((err) => callback && callback(err));
  }

  async cleanupExpired() {
    await this.ready;
    await this.pool.query(
      `DELETE FROM \`${this.tableName}\` WHERE expires < ?`,
      [Date.now()]
    );
  }

  stopCleanup() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }
}

module.exports = MySQLSessionStore;
