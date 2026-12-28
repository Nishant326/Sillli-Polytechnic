import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Cpu,
  Cog,
  FileText,
  HardHat,
  Images,
  Laptop,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  API_BASE_URL,
  SYLLABUS_BRANCHES,
  deriveNoticeCategory,
  formatDate,
  resolveMediaUrl,
} from "../../lib/constants";
import {
  Reveal,
  StaggerGrid,
  StaggerItem,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

const DEPT_ICONS = {
  CSE: Laptop,
  EE: Zap,
  CE: HardHat,
  ECE: Cpu,
  ME: Cog,
};

function College() {
  const [recentNotices, setRecentNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [noticesError, setNoticesError] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".gsap-section-heading").forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/notice`)
      .then((res) => {
        if (Array.isArray(res.data)) {
          setRecentNotices(res.data.slice(0, 3));
        } else {
          setRecentNotices([]);
        }
        setNoticesError(false);
      })
      .catch(() => {
        setNoticesError(true);
        setRecentNotices([]);
      })
      .finally(() => setNoticesLoading(false));

    axios
      .get(`${API_BASE_URL}/events`)
      .then((res) => {
        if (Array.isArray(res.data)) {
          setUpcomingEvents(res.data.slice(0, 3));
        }
      })
      .catch(() => setUpcomingEvents([]));
  }, []);

  const shortcuts = [
    {
      title: "Study Materials",
      description: "Notes & PYQs organized by branch and semester",
      to: "/study_materials",
      icon: BookOpen,
    },
    {
      title: "Events & Fests",
      description: "Upcoming festivals, hackathons & workshops",
      to: "/events",
      icon: Sparkles,
    },
    {
      title: "Event Gallery",
      description: "Albums & highlights from campus life",
      to: "/gallery",
      icon: Images,
    },
    {
      title: "Toppers & Alumni",
      description: "Semester rankings & graduate network",
      to: "/alumni",
      icon: Users,
    },
  ];

  return (
    <div ref={wrapperRef} className="bg-white">
      {/* Quick-Access Shortcuts Bento */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="gsap-section-heading mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
              Quick Access
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              Student Workspace
            </h2>
          </div>
          <p className="text-sm text-neutral-600">
            Jump directly to any academic module.
          </p>
        </div>

        <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.to}>
                <Link
                  to={item.to}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50/50 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-950 hover:bg-white hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.12)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-950 transition-colors group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-950" />
                  </div>
                  <div className="mt-6">
                    <h3 className="text-base font-semibold tracking-tight text-neutral-950">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                      {item.description}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Academic Departments / Syllabus Grid */}
      <section className="border-y border-neutral-200 bg-[#fafafa] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-section-heading mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                Academic Departments
              </p>
              <h2 className="mt-1 text-3xl font-semibold tracking-tight text-black sm:text-4xl">
                Curriculum & Syllabus
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-neutral-600">
              Select any AICTE-approved 3-year diploma discipline to view and
              download official syllabus PDFs.
            </p>
          </div>

          <StaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SYLLABUS_BRANCHES.map((branch, idx) => {
              const Icon = DEPT_ICONS[branch.code] || BookOpen;
              return (
                <StaggerItem
                  key={branch.code}
                  className={idx === 0 ? "md:col-span-2 lg:col-span-1" : ""}
                >
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-7 transition-shadow duration-300 hover:border-neutral-950 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.16)]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-950 text-white">
                          <Icon className="h-5 w-5" strokeWidth={1.75} />
                        </div>
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-600">
                          {branch.code}
                        </span>
                      </div>

                      <h3 className="mt-6 text-lg font-semibold tracking-tight text-neutral-950">
                        {branch.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                        {branch.description}
                      </p>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-5">
                      <span className="font-mono text-[11px] text-neutral-400">
                        {branch.semesters}
                      </span>
                      <Link
                        to={`/syllabus/${branch.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 transition-all group-hover:gap-2.5"
                      >
                        View Syllabus
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}

            {/* Dark Editorial Callout Card */}
            <StaggerItem>
              <div className="flex h-full flex-col justify-between rounded-2xl bg-neutral-950 p-7 text-white bg-grid-dark">
                <div>
                  <span className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-300">
                    Study Archive
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">
                    Need chapter notes or past exam papers?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                    Filter resources by your department and semester to access
                    verified PDFs in seconds.
                  </p>
                </div>
                <Link
                  to="/study_materials"
                  className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-neutral-950 transition-transform hover:scale-[1.03]"
                >
                  Open Archive
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* Latest Notices Preview */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                Announcements
              </p>
              <h2 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-neutral-950">
                Latest Notices
              </h2>
            </div>
            <Link
              to="/notice"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-950"
            >
              View all notices
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        {noticesLoading ? (
          <div className="grid gap-5 md:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : noticesError || recentNotices.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={
              noticesError ? "Unable to load notices" : "No notices published yet"
            }
            description={
              noticesError
                ? "Could not reach the backend server. Ensure the API server is running on port 3000."
                : "New college announcements and PDF circulars will appear here automatically."
            }
          />
        ) : (
          <StaggerGrid className="grid gap-5 md:grid-cols-3">
            {recentNotices.map((notice) => {
              const category = deriveNoticeCategory(notice.title);
              const pdfLink = resolveMediaUrl(notice.pdf_path);
              return (
                <StaggerItem key={notice.id}>
                  <article className="group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-950 hover:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.14)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                        {category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-400">
                        <Calendar className="h-3 w-3" />
                        {formatDate(notice.created_at)}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-semibold tracking-tight text-neutral-950 line-clamp-2">
                      {notice.title}
                    </h3>

                    {notice.description && (
                      <p className="mt-2 text-sm leading-relaxed text-neutral-500 line-clamp-2">
                        {notice.description}
                      </p>
                    )}

                    <div className="mt-auto pt-6">
                      <a
                        href={pdfLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                      >
                        <FileText className="h-4 w-4" />
                        Read Circular PDF
                      </a>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </section>

      {/* Upcoming College Events Preview */}
      {upcomingEvents.length > 0 && (
        <section className="border-t border-neutral-200 bg-[#fafafa] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                    Campus Life
                  </p>
                  <h2 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-neutral-950">
                    Events & Festivals
                  </h2>
                </div>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-950"
                >
                  Explore all events
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>

            <StaggerGrid className="grid gap-5 md:grid-cols-3">
              {upcomingEvents.map((ev) => (
                <StaggerItem key={ev.id}>
                  <Link
                    to={`/events/${ev.id}`}
                    className="group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:-translate-y-1 hover:border-neutral-950 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                        {ev.category}
                      </span>
                      <span className="font-mono text-[11px] uppercase text-neutral-500">
                        {ev.status}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold tracking-tight text-neutral-950">
                      {ev.title}
                    </h3>
                    <p className="mt-2 font-mono text-xs text-neutral-500">
                      {formatDate(ev.event_date)}
                      {ev.venue ? ` · ${ev.venue}` : ""}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-medium text-neutral-950 group-hover:gap-2.5 transition-all">
                      Event details <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}
    </div>
  );
}

export default College;
