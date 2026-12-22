import React, { useEffect, useState, useMemo } from "react";
import { Award, Trophy, Search } from "lucide-react";
import axios from "axios";
import { motion } from "motion/react";
import { API_BASE_URL } from "../../lib/constants";
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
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
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top grayscale contrast-110 transition-transform duration-500 group-hover:scale-105"
    />
  );
}

function MainTopper() {
  const [topperData, setTopperData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

  const branches = useMemo(() => {
    const unique = Array.from(
      new Set(topperData.map((t) => t.branch).filter(Boolean))
    );
    return ["All", ...unique];
  }, [topperData]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topperData
      .filter((t) => {
        const matchBranch = branchFilter === "All" || t.branch === branchFilter;
        const matchQuery =
          !q ||
          (t.name || "").toLowerCase().includes(q) ||
          (t.branch || "").toLowerCase().includes(q);
        return matchBranch && matchQuery;
      })
      .sort((a, b) => Number(a.rankNum || 99) - Number(b.rankNum || 99));
  }, [topperData, branchFilter, query]);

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
                Academic Toppers
              </h1>
              <p className="mt-2 max-w-xl text-sm text-neutral-600">
                Celebrating the highest-performing diploma engineering students
                at Silli Polytechnic.
              </p>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search student name..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>
          </div>

          {branches.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {branches.map((branch) => {
                const active = branchFilter === branch;
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => setBranchFilter(branch)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-950"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="topper-branch-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-neutral-950"
                      />
                    )}
                    <span className="relative z-10">{branch}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Trophy} title="Connection error" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No toppers found"
            description="Published semester achievers will appear here once added by the administration."
          />
        ) : (
          <StaggerGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((t) => {
              const isFirst = Number(t.rankNum) === 1;
              return (
                <StaggerItem key={t.id}>
                  <motion.article
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.25 }}
                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow ${
                      isFirst
                        ? "border-neutral-950 bg-neutral-950 text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.3)]"
                        : "border-neutral-200 bg-white text-neutral-950 hover:border-neutral-950 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.16)]"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-200">
                      <TopperAvatar
                        src={`${API_BASE_URL}${t.file_path}`}
                        name={t.name}
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <span
                        className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[11px] font-semibold shadow-sm ${
                          isFirst
                            ? "bg-white text-neutral-950"
                            : "bg-neutral-950/90 text-white backdrop-blur-xs"
                        }`}
                      >
                        RANK #{t.rankNum}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="text-base font-semibold tracking-tight">
                        {t.name}
                      </h2>
                      <p
                        className={`mt-1 font-mono text-[11px] uppercase tracking-[0.06em] ${
                          isFirst ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        {t.branch} · Sem {t.semester}
                      </p>

                      <div
                        className={`mt-auto pt-5 flex items-center justify-between border-t ${
                          isFirst
                            ? "border-white/10 mt-5"
                            : "border-neutral-100 mt-5"
                        }`}
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            isFirst ? "text-neutral-400" : "text-neutral-500"
                          }`}
                        >
                          <Award className="h-3.5 w-3.5" />
                          {t.year || "Merit"}
                        </span>
                        <span className="font-mono text-xl font-semibold tracking-tight">
                          {t.percentage}%
                        </span>
                      </div>
                    </div>
                  </motion.article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </div>
    </PageTransition>
  );
}

export default MainTopper;
