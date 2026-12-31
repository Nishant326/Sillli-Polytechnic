const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const portal = require("../routes/portal");
const { signStudentToken } = require("../middleware/isAuth");
const { signAdminToken } = require("../middleware/requireAdmin");

test("guest previews and authenticated portal requests", async (t) => {
  process.env.JWT_SECRET = require("node:crypto").randomBytes(32).toString("hex");
  const db = {
    async query(sql) {
      assert.match(sql, /^SELECT id, title, (created_at|event_date) FROM/);
      return [[{ id: 1, title: "Campus news" }]];
    },
  };
  const app = express();
  const handler = (_req, res) => res.json([{ pdf_path: "/uploads/notices/example.pdf" }]);
  app.use(portal(db, { notice: handler, alumni: handler }));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await require("node:events").once(server, "listening");
  const get = (url, options) => fetch("http://127.0.0.1:" + server.address().port + url, options);
  const preview = await (await get("/public/updates")).json();
  assert.equal(preview.notices[0].title, "Campus news");
  assert.equal(preview.events[0].id, 1);
  assert.equal((await get("/notice")).status, 401);
  assert.equal((await get("/alumni", { method: "POST" })).status, 401);
  assert.equal((await get("/uploads/notices/example.pdf")).status, 401);
  for (const token of [signStudentToken({ id: 1 }), signAdminToken({ id: 2 })]) {
    const response = await get("/notice", { headers: { Authorization: "Bearer " + token } });
    assert.equal(response.status, 200);
    const [record] = await response.json();
    assert.match(record.pdf_path, /^\/uploads\/notices\/example.pdf\?ticket=/);
    assert.equal((await get(record.pdf_path.replace("example.pdf", "other.pdf"))).status, 401);
  }
});
