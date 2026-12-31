import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ThemeSwitcher } from "./ui/ThemeSwitcher";
import { EASE_PREMIUM, StatusBanner } from "./ui/MotionPrimitives";

function AdminLogin() {
  const { admin, hasAdmin, loading, login, setupFirstAdmin } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const isSetupMode = hasAdmin === false;

  useEffect(() => {
    if (!loading && admin) {
      navigate("/", { replace: true });
    }
  }, [admin, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (isSetupMode) {
      if (password !== confirmPassword) {
        setStatus({ type: "error", message: "Passwords do not match." });
        return;
      }
      if (password.length < 6) {
        setStatus({
          type: "error",
          message: "Password must be at least 6 characters long.",
        });
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSetupMode) {
        await setupFirstAdmin({ name, email, password });
      } else {
        await login(email, password);
      }
      navigate("/", { replace: true });
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Authentication failed. Check server connection.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12 bg-white">
      {/* Left Panel */}
      <section className="relative hidden lg:col-span-6 lg:flex flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white bg-grid-dark">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-neutral-950">
              <GraduationCap className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight leading-none">
                Silli Polytechnic
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                Staff Dashboard
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-neutral-300">
            Staff Access
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_PREMIUM }}
          className="relative z-10 max-w-md"
        >
          <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
            <ShieldCheck className="h-6 w-6 text-white" strokeWidth={1.75} />
          </div>
          <h1 className="text-4xl font-semibold tracking-[-0.03em] leading-[1.1]">
            {isSetupMode
              ? "Create your admin login."
              : "Manage Silli Polytechnic from one dashboard."}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            {isSetupMode
              ? "No admin login has been created yet. Set your email and password once to secure the dashboard."
              : "Sign in to manage students, notices, syllabus, study notes, PYQs, events, gallery albums, toppers, and alumni."}
          </p>
        </motion.div>

        <div className="relative z-10 border-t border-white/10 pt-6 font-mono text-[11px] text-neutral-500">
          Secure Staff Session · Silli Polytechnic
        </div>
      </section>

      {/* Right Auth Form */}
      <section className="flex flex-col justify-between lg:col-span-6 p-6 sm:p-10 lg:p-14 bg-[#fafafa]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-neutral-950">
              Staff Dashboard
            </span>
          </div>
          <div className="ml-auto">
            <ThemeSwitcher idPrefix="admin-login" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="mx-auto my-auto w-full max-w-sm rounded-3xl border border-neutral-200 bg-white p-7 sm:p-9 shadow-sm"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
            {isSetupMode ? "First-Time Setup" : "Sign In"}
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950">
            {isSetupMode ? "Create Admin Account" : "Staff Login"}
          </h2>
          <p className="mt-1.5 text-xs text-neutral-500">
            {isSetupMode
              ? "Set up your admin email and password to unlock the dashboard."
              : "Sign in with your teacher or administrator account."}
          </p>

          <div className="mt-5">
            <StatusBanner status={status} onDismiss={() => setStatus(null)} />
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {isSetupMode && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    required
                    placeholder="Admin Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="email"
                  required
                  placeholder="admin@sillipoly.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder={isSetupMode ? "Min 6 characters" : "Enter password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-10 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-950"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isSetupMode && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="password"
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isSetupMode ? "Creating..." : "Signing in..."}
                </>
              ) : (
                <>
                  {isSetupMode ? "Create Admin & Login" : "Sign In"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>

        <p className="text-center text-[11px] text-neutral-400">
          © {new Date().getFullYear()} Silli Polytechnic · Staff Dashboard
        </p>
      </section>
    </div>
  );
}

export default AdminLogin;
