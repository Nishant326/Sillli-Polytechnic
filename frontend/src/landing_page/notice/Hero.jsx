import React, { useState, useEffect, useMemo } from "react";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import {
  Bell,
  Calendar,
  Download,
  ExternalLink,
  Search,
  RefreshCw,
} from "lucide-react";
import {
  API_BASE_URL,
  deriveNoticeCategory,
  formatDate,
  resolveMediaUrl,
} from "../../lib/constants";
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

const CATEGORIES = [
  "All",
  "Examination",
  "Administration",
  "Results",
  "Holiday",
  "General",
];

function Hero() {
  const [noticeData, setNoticeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const fetchNotices = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API_BASE_URL}/notice`);
      setNoticeData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setNoticeData([]);
      } else {
        setError("Unable to load notices from the server.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
    localStorage.setItem("lastViewedNotices", Date.now().toString());
  }, []);

  const filtered = useMemo(() => {
    return noticeData.filter((notice) => {
      const category = deriveNoticeCategory(notice.title);
      const matchesCategory =
        activeCategory === "All" || category === activeCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (notice.title || "").toLowerCase().includes(q) ||
        (notice.description || "").toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [noticeData, activeCategory, query]);

  return (
    <PageTransition className="bg-white min-h-[75vh]">
      {/* Page Header */}
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                Official Circulars
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                College Notices
              </h1>
              <p className="mt-2 max-w-xl text-sm text-neutral-600">
                Stay updated with exam routines, holiday schedules, scholarship
                deadlines, and administrative announcements.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchNotices}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notices by title or keyword..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-950"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="notice-filter-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-neutral-950"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Notices Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={Bell}
            title="Connection error"
            description={error}
            action={
              <button
                type="button"
                onClick={fetchNotices}
                className="rounded-full bg-neutral-950 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
              >
                Try Again
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No matching notices"
            description={
              query || activeCategory !== "All"
                ? "Try clearing your search or switching to another category."
                : "No notices have been published yet."
            }
            action={
              (query || activeCategory !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveCategory("All");
                  }}
                  className="rounded-full border border-neutral-300 bg-white px-5 py-2 text-sm font-medium text-neutral-900 hover:border-neutral-950"
                >
                  Reset Filters
                </button>
              )
            }
          />
        ) : (
          <>
            <p className="mb-6 font-mono text-xs text-neutral-500">
              Showing {filtered.length} notice{filtered.length === 1 ? "" : "s"}
            </p>
            <StaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((notice) => {
                const category = deriveNoticeCategory(notice.title);
                const pdfLink = resolveMediaUrl(notice.pdf_path);
                return (
                  <StaggerItem key={notice.id}>
                    <motion.article
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.25 }}
                      className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:border-neutral-950 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.16)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
                          <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                        </div>
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                          {category}
                        </span>
                      </div>

                      <h2 className="mt-5 text-base font-semibold leading-snug tracking-tight text-neutral-950">
                        {notice.title}
                      </h2>

                      <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-400">
                        <Calendar className="h-3 w-3" />
                        {formatDate(notice.created_at)}
                      </p>

                      {notice.description && (
                        <p className="mt-3 text-sm leading-relaxed text-neutral-500 line-clamp-3">
                          {notice.description}
                        </p>
                      )}

                      <div className="mt-auto grid grid-cols-2 gap-2.5 pt-6">
                        <a
                          href={pdfLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-950 hover:bg-neutral-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View PDF
                        </a>
                        <a
                          href={pdfLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-neutral-950 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      </div>
                    </motion.article>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </>
        )}
      </div>
    </PageTransition>
  );
}

export default Hero;
