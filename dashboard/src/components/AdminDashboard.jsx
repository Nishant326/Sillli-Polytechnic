import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "../config/axiosClient";
import {
  Users,
  Bell,
  BookOpen,
  FileBadge,
  ArrowUpRight,
  Search,
  ExternalLink,
  RefreshCw,
  ArrowUpDown,
  Activity,
  ChevronLeft,
  ChevronRight,
  Server,
  Radio,
  Database,
} from "lucide-react";
import { API_BASE_URL, SYLLABUS_BRANCHES, formatDate, resolveMediaUrl } from "../lib/constants";
import {
  AnimatedCounter,
  PageTransition,
  StaggerGrid,
  StaggerItem,
  EmptyState,
} from "./ui/MotionPrimitives";

function StatCard({ title, value, meta, icon: Icon, loading }) {
  return (
    <div className="group rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-200 hover:border-neutral-950 hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.18)]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
          {title}
        </p>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-900 transition-colors group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white">
          <Icon className="h-4 w-4" strokeWidth={1.75} />
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="h-9 w-20 rounded-lg skeleton-shimmer" />
        ) : (
          <p className="font-mono text-3xl font-semibold tracking-tight text-neutral-950">
            {value !== null && value !== undefined ? (
              <AnimatedCounter value={value} />
            ) : (
              "—"
            )}
          </p>
        )}
        <p className="mt-1.5 text-xs text-neutral-500">{meta}</p>
      </div>
    </div>
  );
}

const PAGE_SIZE = 5;

function AdminDashboard() {
  const [totalStudents, setTotalStudents] = useState(null);
  const [studentsStatus, setStudentsStatus] = useState("Checking endpoint...");
  const [notices, setNotices] = useState([]);
  const [topperCount, setTopperCount] = useState(null);
  const [syllabusCount, setSyllabusCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);

  const [query, setQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      await axios.get(`${API_BASE_URL}/`, { timeout: 4000 });
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    }

    // Attempt existing student count endpoint honestly
    axios
      .get(`${API_BASE_URL}/api/students/count`)
      .then((res) => {
        if (typeof res.data?.count === "number") {
          setTotalStudents(res.data.count);
          setStudentsStatus("From /api/students/count");
        } else {
          setTotalStudents(null);
          setStudentsStatus("No count returned");
        }
      })
      .catch(() => {
        setTotalStudents(null);
        setStudentsStatus("Endpoint not connected");
      });

    // Real notices
    try {
      const noticeRes = await axios.get(`${API_BASE_URL}/notice`);
      setNotices(Array.isArray(noticeRes.data) ? noticeRes.data : []);
    } catch {
      setNotices([]);
    }

    // Real toppers
    try {
      const topperRes = await axios.get(`${API_BASE_URL}/topper`);
      setTopperCount(Array.isArray(topperRes.data) ? topperRes.data.length : 0);
    } catch (err) {
      setTopperCount(err.response?.status === 404 ? 0 : null);
    }

    // Real syllabus count aggregated across existing branch endpoints
    try {
      const results = await Promise.allSettled(
        SYLLABUS_BRANCHES.map((b) =>
          axios.get(`${API_BASE_URL}/syllabus/${encodeURIComponent(b.value)}`)
        )
      );
      let count = 0;
      let anySuccess = false;
      for (const r of results) {
        if (r.status === "fulfilled" && Array.isArray(r.value.data)) {
          anySuccess = true;
          count += r.value.data.length;
        } else if (r.status === "rejected" && r.reason?.response?.status === 404) {
          anySuccess = true;
        }
      }
      setSyllabusCount(anySuccess ? count : null);
    } catch {
      setSyllabusCount(null);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const filteredNotices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = notices.filter(
      (n) =>
        !q ||
        (n.title || "").toLowerCase().includes(q) ||
        (n.description || "").toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => {
      const da = new Date(a.created_at || 0).getTime();
      const db = new Date(b.created_at || 0).getTime();
      return sortAsc ? da - db : db - da;
    });
  }, [notices, query, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredNotices.length / PAGE_SIZE));
  const paginatedNotices = filteredNotices.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [query, sortAsc]);

  const quickActions = [
    { label: "Publish Notice", desc: "Upload PDF circular", to: "/create-notice", icon: Bell },
    { label: "Upload Syllabus", desc: "Add branch curriculum", to: "/create-syllabus", icon: BookOpen },
    { label: "Add Topper", desc: "Record merit achiever", to: "/create-topper", icon: FileBadge },
    { label: "Live Monitoring", desc: "AI / IoT stream console", to: "/monitoring", icon: Activity },
  ];

  return (
    <PageTransition className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-3xl">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Real-time snapshot of published academic resources and system health.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOverview}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-950"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Data
        </button>
      </div>

      {/* Stat Cards */}
      <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <StatCard
            title="Live Students"
            value={totalStudents}
            meta={studentsStatus}
            icon={Users}
            loading={loading}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Active Notices"
            value={apiOnline ? notices.length : null}
            meta={apiOnline ? "Published PDF circulars" : "Backend offline"}
            icon={Bell}
            loading={loading}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Syllabus Files"
            value={syllabusCount}
            meta="Across 5 departments"
            icon={BookOpen}
            loading={loading}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Listed Toppers"
            value={topperCount}
            meta="Academic merit records"
            icon={FileBadge}
            loading={loading}
          />
        </StaggerItem>
      </StaggerGrid>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Notices Table */}
        <section className="lg:col-span-8 rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-neutral-950">
                Recent Notices
              </h3>
              <p className="text-xs text-neutral-500">
                {filteredNotices.length} record{filteredNotices.length === 1 ? "" : "s"} fetched from `/notice`
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search notices..."
                  className="h-9 w-44 sm:w-52 rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-xs text-neutral-950 placeholder:text-neutral-400 outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() => setSortAsc((p) => !p)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:border-neutral-950"
                title="Toggle date sort"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortAsc ? "Oldest" : "Newest"}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          ) : paginatedNotices.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Bell}
                title="No notices available"
                description={
                  query
                    ? "No notices match your current search filter."
                    : "Publish a new notice PDF to display it here."
                }
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                      <th className="px-5 py-3 font-medium">Title</th>
                      <th className="px-5 py-3 font-medium">Published</th>
                      <th className="px-5 py-3 font-medium text-right">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {paginatedNotices.map((notice) => (
                      <tr
                        key={notice.id}
                        className="transition-colors hover:bg-neutral-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-neutral-950 line-clamp-1">
                            {notice.title}
                          </p>
                          {notice.description && (
                            <p className="mt-0.5 text-xs text-neutral-500 line-clamp-1">
                              {notice.description}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-neutral-500 whitespace-nowrap">
                          {formatDate(notice.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <a
                            href={resolveMediaUrl(notice.pdf_path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                          >
                            View
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-3 text-xs text-neutral-500">
                  <span className="font-mono">
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={page === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 disabled:opacity-40 hover:border-neutral-950"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={page === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 disabled:opacity-40 hover:border-neutral-950"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Right Column: Quick Actions + System Status */}
        <div className="lg:col-span-4 space-y-6">
          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h3 className="text-base font-semibold tracking-tight text-neutral-950">
              Quick Actions
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Jump directly to content workflows.
            </p>
            <div className="mt-4 space-y-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 transition-all hover:border-neutral-950 hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-950 text-white">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-950">
                          {action.label}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {action.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-neutral-950" />
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-900 bg-neutral-950 p-5 text-white bg-grid-dark">
            <h3 className="text-base font-semibold tracking-tight">
              System Status
            </h3>
            <p className="mt-0.5 text-xs text-neutral-400">
              Live backend integration checks.
            </p>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-neutral-300">
                  <Server className="h-3.5 w-3.5" />
                  Express API
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-white">
                  {apiOnline ? "ONLINE" : "OFFLINE"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-neutral-300">
                  <Database className="h-3.5 w-3.5" />
                  MySQL Resources
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-white">
                  {apiOnline ? "READY" : "UNREACHABLE"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-neutral-300">
                  <Radio className="h-3.5 w-3.5" />
                  Socket.IO Telemetry
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                  NOT CONFIGURED
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}

export default AdminDashboard;
