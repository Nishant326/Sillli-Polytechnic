import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  GraduationCap,
  Hash,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { API_BASE_URL } from "../lib/constants";
import { EASE_PREMIUM } from "../components/ui/MotionPrimitives";

const ActivationPage = () => {
  const [formData, setFormData] = useState({
    roll_no: "",
    email: "",
    dob: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const API_URL = `${API_BASE_URL}/auth/activate`;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleActivation = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match.");
    }

    setLoading(true);

    try {
      const response = await axios.post(
        API_URL,
        {
          roll_no: formData.roll_no.trim(),
          email: formData.email.trim(),
          dob: formData.dob,
          password: formData.password,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Account activated. You can now sign in.");
        navigate("/login");
      }
    } catch (err) {
      console.error("Activation Error:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (err.request
          ? "Cannot reach backend server (check CORS / server URL)."
          : "Activation failed. Check your details.");
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12 bg-white">
      {/* Left Architectural Dark Panel */}
      <section className="relative hidden lg:col-span-5 lg:flex flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white bg-grid-dark">
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-neutral-950">
            <GraduationCap className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight leading-none">
              Silli Polytechnic
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-neutral-400">
              Account Onboarding
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_PREMIUM }}
          className="relative z-10 max-w-md"
        >
          <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
            <ShieldCheck className="h-5 w-5 text-white" strokeWidth={1.75} />
          </div>
          <h1 className="text-white text-3xl xl:text-4xl font-semibold tracking-[-0.03em] leading-[1.12]">
            Verify your student record once to get started.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            Enter your official roll number, registered email address, and date
            of birth as recorded by the college administration to set up your
            secure password.
          </p>

          <ol className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
            {[
              "Match Roll Number, Email & Date of Birth",
              "Create a strong personal portal password",
              "Sign in to access notices, notes, syllabus & PYQs",
            ].map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-neutral-300">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 font-mono text-[11px] text-white">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </motion.div>

        <div className="relative z-10 border-t border-white/10 pt-6 text-[11px] text-neutral-500">
          Need help locating your roll number? Contact the academic office.
        </div>
      </section>

      {/* Right Activation Form */}
      <section className="flex flex-col justify-between lg:col-span-7 p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-400">
            Step 1 of 1
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE_PREMIUM }}
          className="mx-auto my-auto w-full max-w-md py-10"
        >
          <div className="mb-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
              Identity Verification
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-neutral-950">
              Activate Account
            </h2>
            <p className="mt-1.5 text-sm text-neutral-500">
              Confirm your registered college details to enable login.
            </p>
          </div>

          <form onSubmit={handleActivation} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Roll Number
                </label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    name="roll_no"
                    placeholder="e.g. 210505"
                    value={formData.roll_no}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Date of Birth
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-3 text-sm text-neutral-950 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="student@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Create Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="password"
                    name="password"
                    placeholder="Min 6 chars"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Re-enter"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/50 pl-10 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                  />
                </div>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              className="mt-2 group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Activating Account...
                </>
              ) : (
                <>
                  Activate Account
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </motion.button>
          </form>

          <p className="mt-6 text-center text-sm text-neutral-500">
            Already activated?{" "}
            <Link
              to="/login"
              className="font-semibold text-neutral-950 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-950"
            >
              Sign in here
            </Link>
          </p>
        </motion.div>

        <div className="border-t border-neutral-100 pt-5 text-center text-[11px] text-neutral-400">
          © {new Date().getFullYear()} Silli Polytechnic · Ranchi, Jharkhand
        </div>
      </section>
    </div>
  );
};

export default ActivationPage;
