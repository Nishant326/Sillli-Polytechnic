import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Bell,
  X,
  FileBadge,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Activity,
  GraduationCap,
  Clock,
  Calendar,
  Images,
  Users,
  LogOut,
  Settings,
  GraduationCap as StudentIcon,
} from "lucide-react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import apiClient from "../config/axiosClient";
import { useAuth } from "../context/AuthContext";
import { EASE_PREMIUM } from "./ui/MotionPrimitives";
import { SilliPolyLogo } from "./ui/SilliPolyLogo";

const SIDEBAR_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/monitoring", label: "Monitoring", icon: Activity },
  { to: "/academics", label: "Attendance & marks", icon: BookOpen },
  { to: "/manage-students", label: "Students", icon: StudentIcon },
  { to: "/create-notice", label: "Notices", icon: Bell },
  { to: "/manage-events", label: "Events", icon: Calendar },
  { to: "/manage-gallery", label: "Gallery", icon: Images },
  { to: "/create-syllabus", label: "Syllabus", icon: BookOpen },
  { to: "/create-notes", label: "Notes", icon: FileText },
  { to: "/create-pyq", label: "PYQ Archive", icon: Clock },
  { to: "/create-topper", label: "Toppers", icon: FileBadge },
  { to: "/manage-alumni", label: "Alumni", icon: Users },
  { to: "/settings", label: "Settings", icon: Settings },
];

const PAGE_TITLES = {
  "/": { title: "Overview", section: "Dashboard" },
  "/monitoring": { title: "Live Monitoring", section: "AI / IoT Telemetry" },
  "/academics": { title: "Attendance & marks", section: "Teaching" },
  "/manage-students": { title: "Students", section: "Directory" },
  "/create-notice": { title: "Notices", section: "Announcements" },
  "/manage-events": { title: "Events & Fests", section: "Campus Life" },
  "/manage-gallery": { title: "Event Gallery", section: "Media Archive" },
  "/create-syllabus": { title: "Syllabus", section: "Curriculum" },
  "/create-notes": { title: "Lecture Notes", section: "Study Materials" },
  "/create-pyq": { title: "PYQ Archive", section: "Question Papers" },
  "/create-topper": { title: "Toppers", section: "Academic Merit" },
  "/manage-alumni": { title: "Alumni", section: "Graduate Network" },
  "/settings": { title: "Settings", section: "Administration" },
};

function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [apiOnline, setApiOnline] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAuth();

  useEffect(() => {
    apiClient
      .get("/", { timeout: 5000 })
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initials = (admin?.name || "AD")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const teacher = admin?.role === "teacher";
  const items = teacher ? SIDEBAR_ITEMS.filter(item => item.to === "/academics") : SIDEBAR_ITEMS;
  const meta = PAGE_TITLES[location.pathname] || {
    title: "Admin Console",
    section: "Workspace",
  };

  return (
    <div className="console-shell flex min-h-dvh w-full text-neutral-950">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.28, ease: EASE_PREMIUM }}
        className="hidden lg:flex lg:sticky lg:top-0 lg:h-dvh shrink-0 flex-col border-r border-neutral-200 bg-white"
      >
        {/* Brand */}
        <div
          className={`flex h-16 items-center border-b border-neutral-200 ${
            collapsed ? "justify-center px-2" : "justify-between px-5"
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <SilliPolyLogo size={36} />
            {!collapsed && (
              <div className="min-w-0 leading-none">
                <p className="truncate text-sm font-semibold tracking-tight text-neutral-950">
                  Silli Polytechnic
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                  {teacher ? "Teacher Console" : "Admin Console"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Sidebar">
          {!collapsed && (
            <p className="mb-2 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
              Workspace
            </p>
          )}
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `relative flex items-center rounded-xl transition-colors ${
                        collapsed
                          ? "h-10 w-10 mx-auto justify-center"
                          : "gap-3 px-3 py-2.5"
                      } ${
                        isActive
                          ? "text-white"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="admin-nav-active"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-xl bg-neutral-950"
                          />
                        )}
                        <Icon
                          className="relative z-10 h-[18px] w-[18px] shrink-0"
                          strokeWidth={1.75}
                        />
                        {!collapsed && (
                          <span className="relative z-10 truncate text-[13.5px] font-medium">
                            {item.label}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer Profile */}
        <div className="border-t border-neutral-200 p-3">
          <div
            className={`flex items-center rounded-xl bg-neutral-50 border border-neutral-200/80 ${
              collapsed ? "justify-center p-2" : "gap-3 p-2.5"
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-950 font-mono text-xs font-semibold text-white">
              {initials}
            </div>
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-neutral-950">
                    {admin?.name || "Administrator"}
                  </p>
                  <p className="truncate font-mono text-[10px] text-neutral-500">
                    {admin?.email || "admin"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-200 hover:text-neutral-950"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[94vw] flex-col border-r border-neutral-200 bg-white shadow-2xl lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
                <div className="flex items-center gap-2.5">
                  <SilliPolyLogo size={36} />
                  <div className="leading-none">
                    <p className="text-sm font-semibold text-neutral-950">
                      Silli Polytechnic
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                      {teacher ? "Teacher Console" : "Admin Console"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
                  aria-label="Close sidebar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-5">
                <ul className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                              isActive
                                ? "bg-neutral-950 text-white"
                                : "text-neutral-700 hover:bg-neutral-100"
                            }`
                          }
                        >
                          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                          {item.label}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <button onClick={handleLogout} className="flex items-center gap-3 border-t p-5 text-sm font-semibold">
                <LogOut size={18} /> Sign out
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-950 lg:flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400 leading-none">
                {meta.section}
              </p>
              <h1 className="mt-1 truncate text-base font-semibold tracking-tight text-neutral-950 leading-none">
                {meta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="connection inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline === true
                    ? "bg-neutral-950"
                    : apiOnline === false
                    ? "bg-neutral-400"
                    : "bg-neutral-300 animate-pulse"
                }`}
              />
              <span className="font-mono text-[11px]">
                {apiOnline === true
                  ? "Connected"
                  : apiOnline === false
                  ? "Offline"
                  : "Checking…"}
              </span>
            </div>
            <button className="staff-exit" onClick={handleLogout} aria-label="Sign out">
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </header>

        {/* Content + Footer */}
        <main className="flex flex-1 flex-col">
          <div className="console-page mx-auto w-full max-w-[1480px] flex-1 p-4 sm:p-6 xl:p-8">
            {teacher && location.pathname !== "/academics" ? <Navigate to="/academics" replace /> : <Outlet />}
          </div>

          <footer className="mt-auto shrink-0 border-t border-neutral-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <SilliPolyLogo size={24} />
                <span className="font-semibold tracking-tight text-black">
                  Silli Polytechnic
                </span>
                <span className="text-neutral-300">·</span>
                <span>© {new Date().getFullYear()} {teacher ? "Teacher Console" : "Admin Console"}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="https://sillli-polytechnic.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-neutral-950"
                >
                  Student Portal ↗
                </a>
                <a
                  href="https://sillipoly.edu.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-neutral-950"
                >
                  Official Website ↗
                </a>
                {teacher ? (
                  <button type="button" onClick={handleLogout}>Sign out</button>
                ) : (
                <NavLink
                  to="/settings"
                  className="transition-colors hover:text-neutral-950"
                >
                  Settings
                </NavLink>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-neutral-600">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      apiOnline === true ? "bg-neutral-950" : "bg-neutral-400"
                    }`}
                  />
                  {apiOnline === true
                    ? "Online"
                    : apiOnline === false
                    ? "Offline"
                    : "Checking"}
                </span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
