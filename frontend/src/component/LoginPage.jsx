import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Lock, Mail, Eye, EyeOff, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../lib/constants";
import { saveStudentToken } from "../config/axiosClient";
import { EASE_PREMIUM } from "../components/ui/MotionPrimitives";

import ChipDiagram from "../components/ui/ChipDiagram";
import { SilliPolyLogo } from "../components/ui/SilliPolyLogo";
import { ThemeSwitcher } from "../components/ui/ThemeSwitcher";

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
        },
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
    <div className="portal-login grid min-h-screen lg:grid-cols-2 bg-white">
      <section className="login-board bg-grid-dark flex flex-col justify-between text-white">
        <div className="flex items-center gap-3">
          <SilliPolyLogo variant="light" size={44} />
          <div>
            <p className="text-lg font-semibold tracking-tight">
              Silli Polytechnic
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[.16em]">
              Ranchi · Jharkhand
            </p>
          </div>
        </div>
        <ChipDiagram />
        <div className="hidden lg:block">
          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Student portal
          </h1>
          <p className="mt-3 max-w-md text-base leading-relaxed">
            Check your attendance and marks, find course materials and catch up
            on campus notices.
          </p>
        </div>
      </section>
      <section className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex justify-end">
          <ThemeSwitcher idPrefix="login" />
        </div>
        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_PREMIUM }}
          className="mx-auto my-auto w-full max-w-sm py-6 sm:py-10"
        >
          <div className="mb-8">
            <p className="mb-3 font-mono text-xs uppercase tracking-[.14em] text-[var(--sp-accent)]">
              Student login
            </p>
            <h2 className="text-4xl font-semibold tracking-tight">
              Welcome back
            </h2>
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
                  className="h-12 w-full rounded-lg border border-neutral-200 bg-neutral-50/50 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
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
                  className="h-12 w-full rounded-lg border border-neutral-200 bg-neutral-50/50 pl-10 pr-11 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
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
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-neutral-950 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-7 border-t border-neutral-200 pt-6 text-center">
            <p className="text-xs text-neutral-500">
              First time accessing the portal?
            </p>
            <Link
              to="/activate"
              className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sp-accent)] underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-950"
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
