import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import {
  GraduationCap,
  Menu,
  X,
  User,
  Bell,
  ArrowUpRight,
} from "lucide-react";
import { API_BASE_URL } from "../lib/constants";
import { EASE_PREMIUM } from "../components/ui/MotionPrimitives";
import { ThemeSwitcher } from "../components/ui/ThemeSwitcher";

const NAV_ITEMS = [
  { label: "Home", path: "/home" },
  { label: "Notices", path: "/notice" },
  { label: "Events", path: "/events" },
  { label: "Gallery", path: "/gallery" },
  { label: "Study", path: "/study_materials" },
  { label: "Toppers", path: "/topper" },
  { label: "Alumni", path: "/alumni" },
];

function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hasNewNotice, setHasNewNotice] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const checkNewNotices = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/notice`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          const latestNoticeDate = new Date(res.data[0].created_at).getTime();
          const lastViewed = localStorage.getItem("lastViewedNotices");
          if (!lastViewed || latestNoticeDate > parseInt(lastViewed, 10)) {
            setHasNewNotice(true);
          } else {
            setHasNewNotice(false);
          }
        }
      } catch (err) {
        console.error("Failed to check notices", err);
      }
    };

    checkNewNotices();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleNoticeClick = () => {
    setMobileOpen(false);
    setHasNewNotice(false);
    localStorage.setItem("lastViewedNotices", Date.now().toString());
  };

  const isActive = (path) => {
    if (path === "/study_materials") {
      return (
        location.pathname === "/study_materials" ||
        location.pathname.startsWith("/notes/") ||
        location.pathname.startsWith("/pyq/") ||
        location.pathname.startsWith("/syllabus/")
      );
    }
    if (path === "/events") return location.pathname.startsWith("/events");
    if (path === "/gallery") return location.pathname.startsWith("/gallery");
    if (path === "/alumni") return location.pathname.startsWith("/alumni");
    return location.pathname === path;
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-neutral-200 bg-white/90 backdrop-blur-md shadow-[0_1px_12px_rgba(0,0,0,0.04)]"
          : "border-b border-neutral-100 bg-white/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/home"
          className="flex shrink-0 items-center gap-2.5 text-neutral-950 no-underline group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-[18px] w-[18px]" strokeWidth={2} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[14px] font-semibold tracking-tight text-black whitespace-nowrap">
              Silli Polytechnic
            </span>
            <span className="mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 whitespace-nowrap">
              Campus Portal
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden xl:flex items-center gap-0.5 rounded-full border border-neutral-200 bg-neutral-50/80 p-1"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={item.path === "/notice" ? handleNoticeClick : undefined}
                className={`relative rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-white"
                    : "text-neutral-600 hover:text-neutral-950"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-neutral-950"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {item.label}
                  {item.path === "/notice" && hasNewNotice && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-white" : "bg-neutral-950 animate-pulse"
                      }`}
                      aria-label="New notices available"
                    />
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeSwitcher className="hidden sm:inline-flex" idPrefix="nav-desktop" />

          <Link
            to="/profile"
            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-neutral-950 bg-neutral-950 px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.98] whitespace-nowrap"
          >
            <User className="h-3.5 w-3.5" strokeWidth={2} />
            Profile
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-950 transition-colors hover:bg-neutral-100 xl:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-16 z-40 bg-black/25 backdrop-blur-xs xl:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.26, ease: EASE_PREMIUM }}
              className="absolute left-0 right-0 top-16 z-50 border-b border-neutral-200 bg-white px-4 pb-6 pt-3 shadow-xl xl:hidden"
            >
              <div className="mb-3 flex items-center justify-between border-b border-neutral-100 pb-3 sm:hidden">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Theme
                </span>
                <ThemeSwitcher idPrefix="nav-mobile" />
              </div>

              <nav className="grid gap-1 sm:grid-cols-2" aria-label="Mobile navigation">
                {[...NAV_ITEMS, { label: "About", path: "/about" }].map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={
                        item.path === "/notice"
                          ? handleNoticeClick
                          : () => setMobileOpen(false)
                      }
                      className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-neutral-950 text-white"
                          : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.path === "/notice" && hasNewNotice && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            active
                              ? "bg-white text-neutral-950"
                              : "bg-neutral-950 text-white"
                          }`}
                        >
                          <Bell className="h-2.5 w-2.5" /> New
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-4 flex flex-col gap-2 border-t border-neutral-100 pt-4 sm:flex-row">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white"
                >
                  <User className="h-4 w-4" />
                  Student Profile
                </Link>
                <a
                  href="https://sillipoly.edu.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600"
                >
                  Official Website
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
