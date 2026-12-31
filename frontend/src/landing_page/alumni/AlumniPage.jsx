import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-toastify";
import {
  Briefcase,
  Building2,
  MapPin,
  Search,
  Users,
  X,
  Plus,
  ArrowRight,
  Star,
  Loader2,
} from "lucide-react";
import { API_BASE_URL, BRANCH_CODES, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

function AlumniAvatar({ src, name }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || "A")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-xl font-semibold text-white">
        {initials}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top grayscale transition-transform duration-500 group-hover:scale-105"
    />
  );
}

function AlumniPage() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [companyFilter, setCompanyFilter] = useState("All");

  // Public alumni registration (Pending admin approval)
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    graduation_year: "",
    branch: "",
    company: "",
    job_role: "",
    location: "",
    bio: "",
    achievements: "",
    linkedin_url: "",
    photo: null,
  });

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/alumni?status=Approved`)
      .then((res) => setAlumni(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError("Unable to load alumni profiles from the server."))
      .finally(() => setLoading(false));
  }, []);

  const years = useMemo(
    () =>
      ["All", ...Array.from(new Set(alumni.map((a) => String(a.graduation_year)))).sort().reverse()],
    [alumni]
  );

  const branches = useMemo(
    () => ["All", ...Array.from(new Set(alumni.map((a) => a.branch).filter(Boolean))).sort()],
    [alumni]
  );

  const companies = useMemo(
    () => ["All", ...Array.from(new Set(alumni.map((a) => a.company).filter(Boolean))).sort()],
    [alumni]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alumni.filter((a) => {
      const mBranch = branchFilter === "All" || a.branch === branchFilter;
      const mYear = yearFilter === "All" || String(a.graduation_year) === yearFilter;
      const mComp = companyFilter === "All" || a.company === companyFilter;
      const mQ =
        !q ||
        (a.name || "").toLowerCase().includes(q) ||
        (a.company || "").toLowerCase().includes(q) ||
        (a.job_role || "").toLowerCase().includes(q) ||
        (a.location || "").toLowerCase().includes(q);
      return mBranch && mYear && mComp && mQ;
    });
  }, [alumni, branchFilter, yearFilter, companyFilter, query]);

  const featured = useMemo(
    () => filtered.filter((a) => Boolean(a.is_featured)),
    [filtered]
  );

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== "") fd.append(k, v);
    });
    fd.append("status", "Pending");

    try {
      await axios.post(`${API_BASE_URL}/alumni`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile submitted! It will appear after admin verification.");
      setShowSubmit(false);
      setForm({
        name: "",
        graduation_year: "",
        branch: "",
        company: "",
        job_role: "",
        location: "",
        bio: "",
        achievements: "",
        linkedin_url: "",
        photo: null,
      });
    } catch (err) {
      toast.error(err.response?.data?.error || "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                <Users className="h-3.5 w-3.5" />
                Graduate Network
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                College Alumni
              </h1>
              <p className="mt-2 max-w-xl text-sm text-neutral-600">
                Connect with verified graduates of Silli Polytechnic building
                careers across engineering, technology, and public service.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmit(true)}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Submit Alumni Profile
            </button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, role, city..."
                className="h-10 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-neutral-950"
              />
            </div>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
            >
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b === "All" ? "All Departments" : b}
                </option>
              ))}
            </select>

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y === "All" ? "All Graduation Years" : `Class of ${y}`}
                </option>
              ))}
            </select>

            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
            >
              {companies.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Companies" : c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Users} title="Connection error" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No verified alumni profiles yet"
            description="Approved alumni profiles will be showcased here. Graduates can submit their profile for verification."
            action={
              <button
                type="button"
                onClick={() => setShowSubmit(true)}
                className="rounded-full bg-neutral-950 px-5 py-2 text-sm font-medium text-white"
              >
                Submit Your Profile
              </button>
            }
          />
        ) : (
          <>
            {featured.length > 0 && (
              <section className="space-y-4">
                <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">
                  <Star className="h-3.5 w-3.5" />
                  Featured Alumni
                </p>
                <div className="grid gap-6 md:grid-cols-2">
                  {featured.map((a) => (
                    <Link
                      key={a.id}
                      to={`/alumni/${a.id}`}
                      className="group flex flex-col sm:flex-row gap-5 rounded-3xl border border-neutral-900 bg-neutral-950 p-6 text-white bg-grid-dark transition-transform hover:-translate-y-1"
                    >
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-neutral-800">
                        <AlumniAvatar
                          src={a.photo_path ? resolveMediaUrl(a.photo_path) : ""}
                          name={a.name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                          {a.branch} · Class of {a.graduation_year}
                        </span>
                        <h2 className="mt-1 text-xl font-semibold tracking-tight">
                          {a.name}
                        </h2>
                        <p className="mt-1 text-sm text-neutral-300">
                          {a.job_role}
                          {a.company ? ` @ ${a.company}` : ""}
                        </p>
                        {a.bio && (
                          <p className="mt-2 text-xs leading-relaxed text-neutral-400 line-clamp-2">
                            {a.bio}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((a) => (
                <motion.article
                  key={a.id}
                  whileHover={{ y: -4 }}
                  className="group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:border-neutral-950 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
                      <AlumniAvatar
                        src={a.photo_path ? resolveMediaUrl(a.photo_path) : ""}
                        name={a.name}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-neutral-950">
                        {a.name}
                      </h3>
                      <p className="font-mono text-[11px] text-neutral-500">
                        {a.branch} · {a.graduation_year}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-1.5 text-xs text-neutral-600">
                    {a.job_role && (
                      <p className="flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        {a.job_role}
                      </p>
                    )}
                    {a.company && (
                      <p className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        {a.company}
                      </p>
                    )}
                    {a.location && (
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        {a.location}
                      </p>
                    )}
                  </div>

                  {a.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-neutral-500 line-clamp-2">
                      {a.bio}
                    </p>
                  )}

                  <Link
                    to={`/alumni/${a.id}`}
                    className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-neutral-950 group-hover:gap-2.5 transition-all"
                  >
                    View Profile
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.article>
              ))}
            </section>
          </>
        )}
      </div>

      {/* Submit Alumni Modal */}
      <AnimatePresence>
        {showSubmit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSubmit(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="my-8 w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-2xl"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-neutral-950">
                    Submit Alumni Profile
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    All submissions require admin verification before appearing publicly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSubmit(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitProfile} className="space-y-3.5">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    required
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
                  >
                    <option value="">Branch *</option>
                    {BRANCH_CODES.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Graduation Year *"
                    value={form.graduation_year}
                    onChange={(e) =>
                      setForm({ ...form, graduation_year: e.target.value })
                    }
                    className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Company / Organization"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Current Job Role"
                    value={form.job_role}
                    onChange={(e) => setForm({ ...form, job_role: e.target.value })}
                    className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Location (City, Country)"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Short professional introduction..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm outline-none resize-none"
                />
                <textarea
                  rows={2}
                  placeholder="Achievements & career highlights..."
                  value={form.achievements}
                  onChange={(e) =>
                    setForm({ ...form, achievements: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm outline-none resize-none"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setForm({ ...form, photo: e.target.files?.[0] || null })
                  }
                  className="w-full text-xs text-neutral-600"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit for Approval
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

export default AlumniPage;
