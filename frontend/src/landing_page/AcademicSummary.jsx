import { useEffect, useState } from "react";
import { CalendarCheck, ClipboardList } from "lucide-react";
import api from "../config/axiosClient";

function attendanceStats(rows) {
  const present = rows.filter((row) => Number(row.score) === 1).length;
  return {
    present,
    percent: rows.length
      ? Math.round((1000 * present) / rows.length) / 10
      : null,
  };
}

export default function AcademicSummary({ semester }) {
  const [records, setRecords] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/academics/me", { signal: controller.signal })
      .then(({ data }) => setRecords(data))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  if (failed)
    return (
      <p role="alert" className="rounded-2xl border bg-white p-5 text-sm">
        Could not load attendance and marks.{" "}
        <button
          className="underline"
          onClick={() => {
            setFailed(false);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </p>
    );
  if (!records) return <p role="status">Loading attendance and marks…</p>;

  const classes = records.filter((r) => r.kind === "attendance");
  const marks = records.filter((r) => r.kind === "marks");
  const { present, percent } = attendanceStats(classes);
  const subjects = [...new Set(classes.map((r) => r.subject))];
  const panel = "min-w-0 rounded-3xl border border-neutral-200 bg-white p-6";
  return (
    <section
      aria-label="Current semester"
      className="grid items-start gap-5 sm:grid-cols-2"
    >
      <div className={panel}>
        <h2 className="flex items-center gap-2 font-semibold">
          <CalendarCheck size={19} />
          Attendance
        </h2>
        <p className="mt-1 text-xs text-neutral-500">
          Semester {semester} · All subjects
        </p>
        {percent === null ? (
          <p className="mt-5 text-sm text-neutral-500">
            No classes recorded yet.
          </p>
        ) : (
          <>
            <p className="mt-5 text-4xl font-semibold tracking-tight">
              {percent}%
            </p>
            <p className="my-2 text-sm text-neutral-600">
              {present} of {classes.length} classes attended
            </p>
            <div className="mb-5 h-2 overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-emerald-600"
                style={{ width: percent + "%" }}
              />
            </div>
            {subjects.map((subject) => {
              const rows = classes.filter((r) => r.subject === subject);
              const stats = attendanceStats(rows);
              return (
                <details
                  key={subject}
                  className="border-t border-neutral-100 py-3 text-sm"
                >
                  <summary className="cursor-pointer break-words font-medium">
                    <span className="float-right pl-2">{stats.percent}%</span>
                    {subject}{" "}
                    <span className="text-xs text-neutral-500">
                      ({stats.present}/{rows.length})
                    </span>
                  </summary>
                  <ul className="mt-2 max-h-52 overflow-auto">
                    {rows.map((row) => (
                      <li
                        key={row.item}
                        className="flex justify-between py-1 text-xs text-neutral-600"
                      >
                        {row.item}
                        <span
                          className={
                            Number(row.score)
                              ? "text-emerald-700"
                              : "text-red-700"
                          }
                        >
                          {Number(row.score) ? "Present" : "Absent"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </>
        )}
      </div>
      <div className={panel}>
        <h2 className="flex items-center gap-2 font-semibold">
          <ClipboardList size={19} />
          Internal marks
        </h2>
        <p className="mb-5 mt-1 text-xs text-neutral-500">
          Semester {semester} · Score / maximum
        </p>
        {!marks.length && (
          <p className="text-sm text-neutral-500">No marks published yet.</p>
        )}
        {marks.map((row) => (
          <div
            key={JSON.stringify([row.subject, row.item])}
            className="flex items-center justify-between gap-3 border-t border-neutral-100 py-4"
          >
            <div className="min-w-0 break-words">
              <p className="text-sm font-medium">{row.subject}</p>
              <p className="text-xs text-neutral-500">{row.item}</p>
            </div>
            <p className="shrink-0 rounded-xl bg-neutral-100 px-3 py-2 font-semibold tabular-nums">
              {Number(row.score)}{" "}
              <span className="text-xs font-normal text-neutral-600">
                / {Number(row.maximum)}
              </span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
