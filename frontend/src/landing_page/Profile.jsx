import AcademicSummary from "./AcademicSummary";
import React, { useEffect, useState } from "react";
import studentApi, { clearStudentToken } from "../config/axiosClient";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "motion/react";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  GraduationCap,
  Hash,
  LogOut,
  Mail,
  ArrowUpRight,
} from "lucide-react";
import { API_BASE_URL, formatDate } from "../lib/constants";
import { PageTransition, SkeletonCard } from "../components/ui/MotionPrimitives";
import { ThemeSwitcher } from "../components/ui/ThemeSwitcher";

const Profile = () => {
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    studentApi
      .get("/auth/me")
      .then((res) => {
        if (res.status === 200) {
          setUserDetails(res.data.user);
        }
      })
      .catch(() => {
        clearStudentToken();
        toast.error("Session expired. Please sign in again.");
        navigate("/login");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await studentApi.post("/auth/logout", {});
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      clearStudentToken();
      toast.success("Signed out successfully.");
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <SkeletonCard />
      </div>
    );
  }

  if (!userDetails) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-sm text-neutral-500">No student profile data found.</p>
      </div>
    );
  }

  const initials = (userDetails.name || "S")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const fields = [
    {
      label: "Roll / Class ID",
      value: userDetails.roll_no || "—",
      icon: Hash,
      mono: true,
    },
    {
      label: "Registration No.",
      value: userDetails.reg_no || userDetails.class_id || "—",
      icon: GraduationCap,
      mono: true,
    },
    {
      label: "Email Address",
      value: userDetails.email || "—",
      icon: Mail,
      span: true,
    },
    {
      label: "Department / Branch",
      value: userDetails.branch || "—",
      icon: BookOpen,
    },
    {
      label: "Date of Birth",
      value: formatDate(userDetails.dob),
      icon: Calendar,
      mono: true,
    },
  ];

  const shortcuts = [
    { label: "Browse Study Materials", to: "/study_materials", icon: BookOpen },
    { label: "View Latest Notices", to: "/notice", icon: Bell },
    { label: "Academic Toppers", to: "/topper", icon: Award },
  ];

  return (
    <PageTransition className="min-h-[75vh] bg-[#fafafa] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Identity Banner */}
        <div className="overflow-hidden rounded-3xl border border-neutral-900 bg-neutral-950 p-7 sm:p-10 text-white bg-grid-dark">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white text-2xl font-semibold tracking-tight text-neutral-950">
                {initials}
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-400">
                  Student Profile
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {userDetails.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs font-medium text-neutral-200">
                    {userDetails.branch || "Department"}
                  </span>
                  {userDetails.semester && (
                    <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 font-mono text-xs text-neutral-200">
                      Semester {userDetails.semester}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleLogout}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-neutral-950"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </motion.button>
          </div>
        </div>

        <AcademicSummary semester={userDetails.semester} />

        {/* Academic Record Details */}
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-neutral-100 pb-4">
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              Academic Information
            </h2>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-950" />
              Verified Session
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;
              return (
                <div
                  key={field.label}
                  className={`rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 ${
                    field.span ? "sm:col-span-2" : ""
                  }`}
                >
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
                    <Icon className="h-3.5 w-3.5" />
                    {field.label}
                  </p>
                  <p
                    className={`mt-1.5 text-base font-medium text-neutral-950 break-all ${
                      field.mono ? "font-mono" : ""
                    }`}
                  >
                    {field.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Appearance / Theme Preference */}
        <div className="flex flex-col gap-3 rounded-3xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              Visual Theme
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Switch between Premium Black & White and Modern Colourful across the entire portal. Saved automatically.
            </p>
          </div>
          <ThemeSwitcher idPrefix="profile-settings" />
        </div>

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-3">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-neutral-950 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <span className="text-sm font-medium text-neutral-950">
                    {item.label}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-neutral-950" />
              </Link>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
};

export default Profile;
