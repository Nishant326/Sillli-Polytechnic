import React, { useEffect, useState, useMemo } from "react";
import { Award, Trophy, Search } from "lucide-react";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import { API_BASE_URL, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

function TopperAvatar({ src, name }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || "?")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (failed || !src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-3xl font-semibold tracking-tight text-white">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top grayscale contrast-110 transition-transform duration-500 group-hover:scale-105"
    />
  );
}

const getYearLabel = (t) => t.academic_year || (t.year ? String(t.year) : "Unassigned");

function MainTopper() {
  const [topperData, setTopperData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [yearFilter, setYearFilter] = useState("All");
  const [semesterFilter, setSemesterFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/topper`)
      .then((response) => {
        setTopperData(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setTopperData([]);
        } else {
          setError("Unable to load academic toppers from the server.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const academicYears = useMemo(
    () => ["All", ...Array.from(new Set(topperData.map(getYearLabel))).sort().reverse()],
    [topperData]
  );

  const semesters = useMemo(
    () => [
      "All",
      ...Array.from(new Set(topperData.map((t) => String(t.semester))))
        .filter((s) => s !== "undefined" && s !== "null")
        .sort((a, b) => Number(a) - Number(b)),
    ],
    [topperData]
  );

  const branches = useMemo(
    () => ["All", ...Array.from(new Set(topperData.map((t) => t.branch).filter(Boolean))).sort()],
    [topperData]
  );

  // Filter then strictly group: Academic Year -> Semester -> Branch -> Ranked list
  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = topperData.filter((t) => {
      const yLabel = getYearLabel(t);
      const matchYear = yearFilter === "All" || yLabel === yearFilter;
      const matchSem = semesterFilter === "All" || String(t.semester) === semesterFilter;
      const matchBranch = branchFilter === "All" || t.branch === branchFilter;
      const matchQ =
        !q ||
        (t.name || "").toLowerCase().includes(q) ||
        (t.branch || "").toLowerCase().includes(q);
      return matchYear && matchSem && matchBranch && matchQ;
    });

    const yearMap = new Map();
    for (const t of filtered) {
      const y = getYearLabel(t);
      const sem = `Semester ${t.semester ?? "—"}`;
      const br = t.branch || "General";

      if (!yearMap.has(y)) yearMap.set(y, new Map());
      const semMap = yearMap.get(y);
      if (!semMap.has(sem)) semMap.set(sem, new Map());
      const brMap = semMap.get(sem);
      if (!brMap.has(br)) brMap.set(br, []);
      brMap.get(br).push(t);
    }

    // Sort years desc, semesters asc, ranks asc inside every branch group
    const sortedYears = Array.from(yearMap.entries()).sort((a, b) =>
      String(b[0]).localeCompare(String(a[0]))
    );
    return sortedYears.map(([year, semMap]) => ({
      year,
      semesters: Array.from(semMap.entries())
        .sort((a, b) => {
          const na = parseInt(a[0].replace(/\D/g, ""), 10) || 99;
          const nb = parseInt(b[0].replace(/\D/g, ""), 10) || 99;
          return na - nb;
        })
        .map(([sem, brMap]) => ({
          semester: sem,
          branches: Array.from(brMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([branch, records]) => ({
              branch,
              records: [...records].sort(
                (a, b) => Number(a.rankNum || 99) - Number(b.rankNum || 99)
              ),
            })),
        })),
    }));
  }, [topperData, yearFilter, semesterFilter, branchFilter, query]);

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                <Trophy className="h-3.5 w-3.5" />
                Hall of Merit
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                Semester-Wise Toppers
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                Rankings are strictly separated by Academic Year, Semester, and
                Department. Displaying verified records stored in the college database.
              </p>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search student name..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-neutral-950"
              />
            </div>
          </div>

          {/* Hierarchical Filter Controls */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                Academic Year
              </label>
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
              >
                {academicYears.map((y) => (
                  <option key={y} value={y}>
                    {y === "All" ? "All Academic Years" : y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                Semester
              </label>
              <select
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
              >
                {semesters.map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All Semesters" : `Semester ${s}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                Branch
              </label>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
              >
                {branches.map((b) => (
                  <option key={b} value={b}>
                    {b === "All" ? "All Branches" : b}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Trophy} title="Connection error" description={error} />
        ) : grouped.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No topper records match"
            description="No database records were found for the selected Academic Year, Semester, and Branch."
          />
        ) : (
          grouped.map((yearGroup) => (
            <section key={yearGroup.year} className="space-y-8">
              <div className="flex items-center gap-3 border-b border-neutral-200 pb-3">
                <span className="rounded-lg bg-neutral-950 px-3 py-1 font-mono text-xs font-semibold text-white">
                  {yearGroup.year}
                </span>
                <h2 className="text-xl font-semibold tracking-tight text-neutral-950">
                  Academic Year {yearGroup.year}
                </h2>
              </div>

              <div className="space-y-10">
                {yearGroup.semesters.map((semGroup) => (
                  <div key={`${yearGroup.year}-${semGroup.semester}`} className="space-y-6">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
                      {semGroup.semester}
                    </h3>

                    <div className="space-y-8">
                      {semGroup.branches.map((brGroup) => (
                        <div
                          key={`${yearGroup.year}-${semGroup.semester}-${brGroup.branch}`}
                          className="rounded-3xl border border-neutral-200 bg-[#fafafa] p-5 sm:p-7"
                        >
                          <div className="mb-5 flex items-center justify-between">
                            <p className="text-sm font-semibold text-neutral-950">
                              {brGroup.branch} · {semGroup.semester}
                            </p>
                            <span className="font-mono text-[11px] text-neutral-500">
                              {brGroup.records.length} ranked
                            </span>
                          </div>

                          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {brGroup.records.map((t) => {
                              const isFirst = Number(t.rankNum) === 1;
                              return (
                                <motion.article
                                  key={t.id}
                                  whileHover={{ y: -4 }}
                                  transition={{ duration: 0.22 }}
                                  className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow ${
                                    isFirst
                                      ? "border-neutral-950 bg-neutral-950 text-white shadow-lg"
                                      : "border-neutral-200 bg-white text-neutral-950 hover:border-neutral-950 hover:shadow-md"
                                  }`}
                                >
                                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-200">
                                    <TopperAvatar
                                      src={resolveMediaUrl(t.file_path)}
                                      name={t.name}
                                    />
                                    <span
                                      className={`absolute right-3 top-3 rounded-full px-3 py-1 font-mono text-[11px] font-semibold shadow-sm ${
                                        isFirst
                                          ? "bg-white text-neutral-950"
                                          : "bg-neutral-950/90 text-white"
                                      }`}
                                    >
                                      {Number(t.rankNum) === 1
                                        ? "1ST RANK"
                                        : Number(t.rankNum) === 2
                                        ? "2ND RANK"
                                        : Number(t.rankNum) === 3
                                        ? "3RD RANK"
                                        : `RANK #${t.rankNum}`}
                                    </span>
                                  </div>

                                  <div className="flex flex-1 flex-col p-5">
                                    <h4 className="text-base font-semibold tracking-tight">
                                      {t.name}
                                    </h4>
                                    <p
                                      className={`mt-1 font-mono text-[11px] uppercase ${
                                        isFirst ? "text-neutral-400" : "text-neutral-500"
                                      }`}
                                    >
                                      {t.branch} · Sem {t.semester}
                                    </p>

                                    <div
                                      className={`mt-auto flex items-center justify-between border-t pt-4 mt-4 ${
                                        isFirst ? "border-white/15" : "border-neutral-100"
                                      }`}
                                    >
                                      <span
                                        className={`inline-flex items-center gap-1.5 text-xs ${
                                          isFirst ? "text-neutral-300" : "text-neutral-500"
                                        }`}
                                      >
                                        <Award className="h-3.5 w-3.5" />
                                        {getYearLabel(t)}
                                      </span>
                                      <span className="font-mono text-xl font-semibold">
                                        {t.percentage}%
                                      </span>
                                    </div>
                                  </div>
                                </motion.article>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </PageTransition>
  );
}

export default MainTopper;
