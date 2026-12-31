import React, { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  GitBranch,
  RotateCcw,
} from "lucide-react";
import { BRANCH_CODES } from "../../lib/constants";
import { EASE_PREMIUM, PageTransition } from "../../components/ui/MotionPrimitives";

function NotesSection() {
  const { student } = useOutletContext();
  const [formData, setFormData] = useState({
    branch: "",
    semester: "",
  });
  const [showResources, setShowResources] = useState(false);
  const [error, setError] = useState("");

  const handleChanges = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.branch || !formData.semester) {
      setError("Please select both a branch and a semester.");
      return;
    }
    setShowResources(true);
  };

  const handleReset = () => {
    setShowResources(false);
    setFormData({ branch: "", semester: "" });
  };

  const selectedBranchObj = BRANCH_CODES.find((b) => b.code === formData.branch);

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      {/* Header Band */}
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500">
            Academic Archive
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
            Study Materials
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-600">
            Choose your engineering department and semester to access unit-wise
            lecture notes and previous year question papers.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {!showResources ? (
            <motion.div
              key="selector"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_PREMIUM }}
              className="mx-auto max-w-lg rounded-3xl border border-neutral-200 bg-white p-7 sm:p-9 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.18)]"
            >
              <div className="mb-7 flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-950 text-white">
                  <BookOpen className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
                    Find Your Resources
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Filter by department & semester
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Branch */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                    <GitBranch className="h-3.5 w-3.5" />
                    Department / Branch
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChanges}
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm text-neutral-950 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
                  >
                    <option value="">Choose branch...</option>
                    {BRANCH_CODES.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Semester Pills + Select */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Semester
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {[1, 2, 3, 4, 5, 6].map((sem) => {
                      const active = String(formData.semester) === String(sem);
                      return (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              semester: String(sem),
                            }));
                            setError("");
                          }}
                          className={`h-11 rounded-xl border font-mono text-sm font-medium transition-all ${
                            active
                              ? "border-neutral-950 bg-neutral-950 text-white shadow-sm"
                              : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50"
                          }`}
                        >
                          S{sem}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <p className="rounded-xl border border-neutral-900/15 bg-neutral-100 px-3.5 py-2.5 text-center text-xs font-medium text-neutral-900">
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
                >
                  Open Resources
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </motion.button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_PREMIUM }}
              className="space-y-8"
            >
              <div className="flex flex-col gap-3 border-b border-neutral-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-neutral-700">
                    {formData.branch} Â· Semester {formData.semester}
                  </span>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
                    {selectedBranchObj?.name || formData.branch}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Change Selection
                </button>
              </div>

              {!student && <p className="text-sm text-neutral-700">Sign in to open lecture notes and exam papers.</p>}
              <div className="grid gap-5 md:grid-cols-2">
                <Link
                  to={`/notes/${formData.branch}/${formData.semester}`}
                  className="group flex flex-col justify-between rounded-3xl border border-neutral-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-950 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-white">
                      <BookOpen className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <ChevronRight className="h-5 w-5 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-neutral-950" />
                  </div>
                  <div className="mt-8">
                    <h3 className="text-xl font-semibold tracking-tight text-neutral-950">
                      Lecture Notes
                    </h3>
                    <p className="mt-2 text-sm text-neutral-500">
                      Unit-wise PDF notes for Semester {formData.semester}{" "}
                      subjects in {formData.branch}.
                    </p>
                  </div>
                </Link>

                <Link
                  to={`/pyq/${formData.branch}/${formData.semester}`}
                  className="group flex flex-col justify-between rounded-3xl border border-neutral-900 bg-neutral-950 p-8 text-white bg-grid-dark transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-neutral-950">
                      <Clock className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <ChevronRight className="h-5 w-5 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                  </div>
                  <div className="mt-8">
                    <h3 className="text-xl font-semibold tracking-tight">
                      Previous Year Questions
                    </h3>
                    <p className="mt-2 text-sm text-neutral-400">
                      Archived semester question papers for exam preparation.
                    </p>
                  </div>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}

export default NotesSection;
