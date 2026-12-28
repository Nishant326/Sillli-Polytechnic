import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  GraduationCap,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  BookOpen,
  Bell,
  Award,
} from "lucide-react";
import { API_BASE_URL, SYLLABUS_BRANCHES } from "../lib/constants";
import { saveStudentToken } from "../config/axiosClient";
import { EASE_PREMIUM } from "../components/ui/MotionPrimitives";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const API_URL = `${API_BASE_URL}/auth/login`;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(
        API_URL,
        { email, password },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        if (response.data?.token) {
          saveStudentToken(response.data.token);
        }
        toast.success("Welcome back to Silli Polytechnic.");
        navigate("/home");
      }
    } catch (err) {
      console.error("Login Error:", err);
      const errorMessage =
        err.response?.data?.message || "Invalid email or password.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12 bg-white">
      {/* Left Architectural Dark Panel */}
      <section className="relative hidden lg:col-span-6 xl:col-span-7 lg:flex flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white bg-grid-dark">
        {/* Background campus image subtly overlaid in monochrome */}
        <img
          src="/media/images/SILLI_POLYTECHNIC-1.avif"
          alt="Silli Polytechnic Campus"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 grayscale contrast-125"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/75 to-neutral-950/60" />

        {/* Top Brand */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-neutral-950">
              <GraduationCap className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight leading-none">
                Silli Polytechnic
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                Ranchi, Jharkhand
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-wider uppercase text-neutral-300 backdrop-blur-xs">
            AICTE Approved · JUT Affiliated
          </span>
        </div>

        {/* Center Editorial Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_PREMIUM }}
          className="relative z-10 max-w-xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-400">
            Student Academic Portal
          </p>
          <h1 className="mt-4 text-4xl xl:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-white">
            Precision engineering education, unified in one workspace.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-neutral-400">
            Access official college notices, branch-wise syllabi, lecture notes,
            previous year question papers, and academic toppers from a single
            streamlined portal.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            <div className="space-y-1.5">
              <BookOpen className="h-4 w-4 text-neutral-300" strokeWidth={1.75} />
              <p className="text-sm font-semibold text-white">Study Archive</p>
              <p className="text-xs text-neutral-400">Notes, Syllabus & PYQs</p>
            </div>
            <div className="space-y-1.5">
              <Bell className="h-4 w-4 text-neutral-300" strokeWidth={1.75} />
              <p className="text-sm font-semibold text-white">Live Notices</p>
              <p className="text-xs text-neutral-400">Direct PDF circulars</p>
            </div>
            <div className="space-y-1.5">
              <Award className="h-4 w-4 text-neutral-300" strokeWidth={1.75} />
              <p className="text-sm font-semibold text-white">Topper Board</p>
              <p className="text-xs text-neutral-400">Academic excellence</p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Departments Strip */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
          <span className="mr-2 text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
            Departments
          </span>
          {SYLLABUS_BRANCHES.map((dept) => (
            <span
              key={dept.code}
              className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-neutral-300"
            >
              {dept.code}
            </span>
          ))}
        </div>
      </section>

      {/* Right Authentication Form */}
      <section className="flex flex-col justify-between lg:col-span-6 xl:col-span-5 p-6 sm:p-10 lg:p-14">
        {/* Mobile Header */}
        <div className="flex items-center justify-between lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <GraduationCap className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-neutral-950">
              Silli Polytechnic
            </span>
          </div>
          <Link
            to="/activate"
            className="text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          >
            New student? Activate →
          </Link>
        </div>

        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_PREMIUM }}
          className="mx-auto my-auto w-full max-w-sm py-10"
        >
          <div className="mb-8 flex items-center gap-3">
            <img
              src="/media/images/TILOGO.png"
              alt="Silli Polytechnic Logo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-9 w-9 rounded-lg object-contain grayscale"
            />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                Sign In
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-neutral-950">
                Student Login
              </h2>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="login-email"
                  type="email"
                  placeholder="student@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-11 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition-colors hover:text-neutral-950"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Continue to Portal
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-center">
            <p className="text-xs text-neutral-500">First time accessing the portal?</p>
            <Link
              to="/activate"
              className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-950"
            >
              Activate your student account
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.div>

        {/* Bottom Copyright */}
        <div className="flex items-center justify-between border-t border-neutral-100 pt-5 text-[11px] text-neutral-400">
          <span>© {new Date().getFullYear()} Silli Polytechnic</span>
          <a
            href="https://sillipoly.edu.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-neutral-950"
          >
            sillipoly.edu.in ↗
          </a>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
