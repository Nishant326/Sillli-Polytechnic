import { useState } from "react";
import api from "../../config/axiosClient";
import { BRANCH_CODES } from "../../lib/constants";

const field =
  "mt-1 block w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-950";
const action =
  "rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40";
const today = () =>
  new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

export default function Academics() {
  const [kind, setKind] = useState("attendance");
  const [sheet, setSheet] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attendance = kind === "attendance";

  async function load(event) {
    event.preventDefault();
    const { branch, semester, subject, date, period, assessment } =
      Object.fromEntries(new FormData(event.currentTarget));
    const item = attendance ? date + " · P" + period : assessment.trim();
    const params = { branch, semester, subject: subject.trim(), item, kind };
    setBusy(true);
    setError("");
    try {
      const { data } = await api.get("/academics/sheet", { params });
      if (!data.length)
        setError("No students registered for this branch and semester.");
      else setSheet({ params, data });
    } catch (err) {
      setError(
        err.response?.data?.error || "Could not load this class. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Class register</h1>
      <form
        onSubmit={load}
        className="rounded-3xl border border-neutral-200 bg-white p-5"
      >
        <fieldset disabled={busy || !!sheet} className="space-y-5">
          <div className="inline-flex rounded-xl bg-neutral-100 p-1">
            {["attendance", "marks"].map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={kind === mode}
                className={
                  "rounded-lg px-4 py-2 text-sm font-medium " +
                  (kind === mode ? "bg-white shadow-sm" : "text-neutral-500")
                }
                onClick={() => {
                  setKind(mode);
                  setError("");
                }}
              >
                {mode === "attendance" ? "Attendance" : "Internal marks"}
              </button>
            ))}
          </div>
          <div className="grid gap-4 text-sm font-medium sm:grid-cols-2 lg:grid-cols-3">
            <label>
              Branch
              <select name="branch" className={field}>
                {BRANCH_CODES.map((b) => (
                  <option key={b.code}>{b.code}</option>
                ))}
              </select>
            </label>
            <label>
              Semester
              <select name="semester" className={field}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Subject
              <input
                className={field}
                required
                maxLength={80}
                name="subject"
                placeholder="e.g. Mathematics"
              />
            </label>
            {attendance ? (
              <>
                <label>
                  Class date
                  <input
                    className={field}
                    type="date"
                    name="date"
                    required
                    defaultValue={today()}
                    max={today()}
                  />
                </label>
                <label>
                  Period
                  <select className={field} name="period">
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <label>
                Assessment
                <input
                  className={field}
                  name="assessment"
                  required
                  maxLength={80}
                  placeholder="e.g. Internal 1"
                />
              </label>
            )}
          </div>
          {!sheet && (
            <button className={action}>
              {busy ? "Loading…" : "Open register"}
            </button>
          )}
        </fieldset>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
      {sheet && <Register {...sheet} close={() => setSheet(null)} />}
    </div>
  );
}

function Register({ params, data, close }) {
  const attendance = params.kind === "attendance";
  const [original, setOriginal] = useState(data);
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      data.map((r) => [r.id, r.score === null ? "" : String(Number(r.score))]),
    ),
  );
  const [max, setMax] = useState(
    Number(data.find((r) => r.maximum)?.maximum || 20),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const count = Object.values(values).filter((v) => v !== "").length;
  const changed = original
    .map((r) => ({
      id: r.id,
      score: values[r.id] === "" ? null : Number(values[r.id]),
    }))
    .filter(({ score }, i) => {
      const prev = original[i];
      return score === null
        ? prev.score !== null
        : prev.score === null ||
            Number(prev.score) !== score ||
            (!attendance && Number(prev.maximum) !== Number(max));
    });

  async function save(event) {
    event.preventDefault();
    if (
      changed.some((r) => r.score === null) &&
      !window.confirm("Remove the cleared entries from student profiles?")
    )
      return;
    setSaving(true);
    setMessage("");
    try {
      await api.post("/academics/sheet", {
        ...params,
        maximum: Number(max),
        rows: changed,
      });
      setOriginal(
        data.map((r) => ({
          ...r,
          score: values[r.id] === "" ? null : Number(values[r.id]),
          maximum: max,
        })),
      );
      setMessage("Saved. Students can now see their updated records.");
    } catch (err) {
      setMessage(err.response?.data?.error || "Could not save. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={save}
      className="rounded-3xl border border-neutral-200 bg-white p-5"
    >
      <fieldset disabled={saving}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">
            {count} of {data.length} recorded
          </h2>
          <button
            type="button"
            className="text-sm underline"
            onClick={() => {
              if (!changed.length || window.confirm("Discard unsaved changes?"))
                close();
            }}
          >
            Change class or assessment
          </button>
        </div>
        <p className="my-3 text-sm text-neutral-500">
          Blank entries are excluded. Clearing a saved entry removes it.
        </p>
        {attendance ? (
          <button
            type="button"
            className="mb-3 rounded-xl border px-3 py-2 text-sm"
            onClick={() => {
              setValues(
                Object.fromEntries(
                  Object.entries(values).map(([id, v]) => [id, v || "1"]),
                ),
              );
              setMessage("");
            }}
          >
            Mark unrecorded students present
          </button>
        ) : (
          <label className="mb-3 block max-w-44 text-sm">
            Maximum marks
            <input
              className={field}
              type="number"
              min="0.01"
              max="9999.99"
              step="0.01"
              required
              value={max}
              onChange={(e) => {
                setMax(e.target.value);
                setMessage("");
              }}
            />
          </label>
        )}
        {data.map((r) => (
          <label
            key={r.id}
            className="flex items-center justify-between gap-2 border-t border-neutral-100 py-3 text-sm"
          >
            <span className="min-w-0 break-words font-medium">
              {r.name}
              <span className="block text-xs text-neutral-500">
                {r.roll_no}
              </span>
            </span>
            <span className="w-32 shrink-0">
              {attendance ? (
                <select
                  className={field}
                  value={values[r.id]}
                  onChange={(e) => {
                    setValues({ ...values, [r.id]: e.target.value });
                    setMessage("");
                  }}
                >
                  <option value="">Unmarked</option>
                  <option value="1">Present</option>
                  <option value="0">Absent</option>
                </select>
              ) : (
                <input
                  type="number"
                  min="0"
                  max={max}
                  step="0.01"
                  placeholder="—"
                  className={field}
                  value={values[r.id]}
                  onChange={(e) => {
                    setValues({ ...values, [r.id]: e.target.value });
                    setMessage("");
                  }}
                />
              )}
            </span>
          </label>
        ))}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button disabled={!changed.length || saving} className={action}>
            {saving
              ? "Saving…"
              : attendance
                ? "Save attendance"
                : "Publish marks"}
          </button>
          <p role="status" className="text-sm">
            {message}
          </p>
        </div>
      </fieldset>
    </form>
  );
}
