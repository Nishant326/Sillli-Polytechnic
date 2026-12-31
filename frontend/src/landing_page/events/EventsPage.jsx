import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import {
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  Search,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import {
  API_BASE_URL,
  EVENT_CATEGORIES,
  EVENT_STATUSES,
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

function EventPoster({ src, title }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-neutral-950 p-6 text-center text-white bg-grid-dark">
        <div>
          <Calendar className="mx-auto h-7 w-7 text-neutral-400" strokeWidth={1.5} />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
            Campus Event
          </p>
          <p className="mt-1 text-sm font-semibold line-clamp-2">{title}</p>
        </div>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={title}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
    />
  );
}

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/events`)
      .then((res) => setEvents(Array.isArray(res.data) ? res.data : []))
      .catch(() => {
        setError("Unable to load events. Ensure the backend server is running.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      const matchStatus = statusFilter === "All" || ev.status === statusFilter;
      const matchCategory =
        categoryFilter === "All" || ev.category === categoryFilter;
      const matchQuery =
        !q ||
        (ev.title || "").toLowerCase().includes(q) ||
        (ev.venue || "").toLowerCase().includes(q) ||
        (ev.description || "").toLowerCase().includes(q);
      return matchStatus && matchCategory && matchQuery;
    });
  }, [events, statusFilter, categoryFilter, query]);

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                <Sparkles className="h-3.5 w-3.5" />
                Festivals & Activities
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                College Events
              </h1>
              <p className="mt-2 max-w-xl text-sm text-neutral-600">
                Discover upcoming college fests, technical competitions,
                cultural nights, workshops, seminars, and our past event archive.
              </p>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events or venue..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-neutral-950"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {["All", ...EVENT_STATUSES].map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="event-status-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-neutral-950"
                      />
                    )}
                    <span className="relative z-10">{st}</span>
                  </button>
                );
              })}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 w-full max-w-[220px] rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-800 outline-none focus:border-neutral-950"
            >
              <option value="All">All Categories</option>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Calendar} title="Connection error" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No events found"
            description={
              query || statusFilter !== "All" || categoryFilter !== "All"
                ? "Try clearing your search or changing the filters."
                : "College festivals and upcoming events published by the administration will appear here."
            }
          />
        ) : (
          <StaggerGrid className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ev) => {
              const posterUrl = ev.poster_path
                ? resolveMediaUrl(ev.poster_path)
                : ev.banner_path
                ? resolveMediaUrl(ev.banner_path)
                : "";
              return (
                <StaggerItem key={ev.id}>
                  <motion.article
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:border-neutral-950 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.18)]"
                  >
                    <Link
                      to={`/events/${ev.id}`}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 block"
                    >
                      <EventPoster src={posterUrl} title={ev.title} />
                      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3">
                        <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-950 shadow-xs">
                          {ev.category}
                        </span>
                        <span className="rounded-full bg-neutral-950/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                          {ev.status}
                        </span>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-6">
                      <Link to={`/events/${ev.id}`} className="block">
                        <h2 className="text-lg font-semibold tracking-tight text-neutral-950 group-hover:underline decoration-neutral-300 underline-offset-4">
                          {ev.title}
                        </h2>
                      </Link>

                      <div className="mt-3 space-y-1.5 text-xs text-neutral-500">
                        <p className="inline-flex items-center gap-2 font-mono">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          {formatDate(ev.event_date)}
                        </p>
                        {ev.event_time && (
                          <p className="flex items-center gap-2 font-mono">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            {ev.event_time}
                          </p>
                        )}
                        {ev.venue && (
                          <p className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            {ev.venue}
                          </p>
                        )}
                      </div>

                      {ev.description && (
                        <p className="mt-3 text-sm leading-relaxed text-neutral-600 line-clamp-2">
                          {ev.description}
                        </p>
                      )}

                      <div className="mt-auto flex items-center gap-2 pt-6">
                        <Link
                          to={`/events/${ev.id}`}
                          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-neutral-950 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                        >
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {ev.registration_url && ev.status !== "Completed" && (
                          <a
                            href={ev.registration_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-neutral-200 px-3 text-xs font-medium text-neutral-900 hover:border-neutral-950"
                          >
                            Register
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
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

export default EventsPage;
