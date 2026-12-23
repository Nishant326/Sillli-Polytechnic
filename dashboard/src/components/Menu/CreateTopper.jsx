import React, { useState, useEffect, useMemo } from "react";
import {
  FileBadge,
  Send,
  Loader2,
  Search,
  RefreshCw,
  Trash2,
} from "lucide-react";
import axios from "../../config/axiosClient";
import {
  API_BASE_URL,
  BRANCH_CODES,
  ACADEMIC_YEARS,
  resolveMediaUrl,
} from "../../lib/constants";
import { FileUploadZone, UploadProgressBar } from "../ui/FileUploadZone";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

const CreateTopper = () => {
  const [topper, setTopper] = useState({
    name: "",
    branch: "",
    semester: "",
    academic_year: ACADEMIC_YEARS[0],
    year: "2026",
    rankNum: "",
    percentage: "",
    image: null,
  });
  const [fileError, setFileError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [status, setStatus] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [existing, setExisting] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [query, setQuery] = useState("");
  const [semFilter, setSemFilter] = useState("All");

  const fetchToppers = async () => {
    setLoadingList(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/topper`);
      setExisting(Array.isArray(res.data) ? res.data : []);
    } catch {
      setExisting([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchToppers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTopper((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (file) => {
    if (file.type !== "image/jpeg" && file.type !== "image/png" && file.type !== "image/jpg") {
      setFileError("Please upload a valid JPEG or PNG image.");
      return;
    }
    setFileError("");
    setTopper((prev) => ({ ...prev, image: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topper.image) {
      setFileError("Please attach a student portrait photo.");
      return;
    }

    const formData = new FormData();
    formData.append("name", topper.name);
    formData.append("semester", topper.semester);
    formData.append("academic_year", topper.academic_year);
    formData.append("year", topper.year);
    formData.append("branch", topper.branch);
    formData.append("rankNum", topper.rankNum);
    formData.append("percentage", topper.percentage);
    formData.append("image", topper.image);

    setSubmitting(true);
    setStatus(null);
    setUploadProgress(0);

    try {
      await axios.post(`${API_BASE_URL}/topper`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setStatus({ type: "success", message: "Topper added successfully." });
      setTopper({
        name: "",
        semester: "",
        academic_year: ACADEMIC_YEARS[0],
        year: "2026",
        rankNum: "",
        branch: "",
        percentage: "",
        image: null,
      });
      fetchToppers();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to add topper.",
      });
    } finally {
      setSubmitting(false);
      setTimeout(() => setUploadProgress(null), 600);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`${API_BASE_URL}/topper/${deleteTarget.id}`);
      setStatus({ type: "success", message: "Topper record removed." });
      setDeleteTarget(null);
      fetchToppers();
    } catch {
      setStatus({ type: "error", message: "Failed to delete topper record." });
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return existing
      .filter((t) => {
        const matchSem = semFilter === "All" || String(t.semester) === semFilter;
        const matchQ =
          !q ||
          (t.name || "").toLowerCase().includes(q) ||
          (t.branch || "").toLowerCase().includes(q);
        return matchSem && matchQ;
      })
      .sort(
        (a, b) =>
          Number(a.semester || 0) - Number(b.semester || 0) ||
          Number(a.rankNum || 99) - Number(b.rankNum || 99)
      );
  }, [existing, query, semFilter]);

  return (
    <PageTransition className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
          Semester-Wise Toppers
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Assign unique rankings per Academic Year, Semester, and Branch.
        </p>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <FileBadge className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Add Topper Record
              </h3>
              <p className="text-xs text-neutral-500">Unique rank validated by server</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Student Full Name *"
              value={topper.name}
              onChange={handleChange}
              required
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                name="academic_year"
                value={topper.academic_year}
                onChange={handleChange}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <input
                type="number"
                name="year"
                placeholder="Year (e.g. 2026)"
                value={topper.year}
                onChange={handleChange}
                required
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                name="branch"
                value={topper.branch}
                onChange={handleChange}
                required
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
                name="semester"
                placeholder="Semester (1-6) *"
                min="1"
                max="6"
                value={topper.semester}
                onChange={handleChange}
                required
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                name="rankNum"
                placeholder="Rank (1, 2, 3...) *"
                min="1"
                value={topper.rankNum}
                onChange={handleChange}
                required
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
              <input
                type="number"
                step="0.01"
                name="percentage"
                placeholder="SGPA / % *"
                value={topper.percentage}
                onChange={handleChange}
                required
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
            </div>

            <FileUploadZone
              id="topperImageInput"
              accept="image/jpeg,image/png"
              file={topper.image}
              onFileSelect={handleFileSelect}
              onClear={() => setTopper((prev) => ({ ...prev, image: null }))}
              label="Topper Photo"
              hint="JPEG or PNG portrait image"
              previewType="image"
              error={fileError}
            />

            <UploadProgressBar progress={uploadProgress} label="Uploading portrait..." />

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Save Topper
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Topper Records ({filtered.length})
              </h3>
              <p className="text-xs text-neutral-500">Grouped by semester</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={semFilter}
                onChange={(e) => setSemFilter(e.target.value)}
                className="h-9 rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 text-xs outline-none"
              >
                <option value="All">All Semesters</option>
                {[1, 2, 3, 4, 5, 6].map((s) => (
                  <option key={s} value={String(s)}>
                    Sem {s}
                  </option>
                ))}
              </select>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search..."
                  className="h-9 w-36 rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-xs outline-none"
                />
              </div>
              <button
                type="button"
                onClick={fetchToppers}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 hover:border-neutral-950"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            {loadingList ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={FileBadge}
                  title="No toppers found"
                  description="Add semester toppers using the form."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Group</th>
                    <th className="px-5 py-3 font-medium">Rank</th>
                    <th className="px-5 py-3 font-medium text-right">Score</th>
                    <th className="px-5 py-3 font-medium text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filtered.map((t) => (
                    <tr key={t.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveMediaUrl(t.file_path)}
                            alt={t.name}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="h-8 w-8 rounded-lg border border-neutral-200 object-cover grayscale"
                          />
                          <p className="font-medium text-neutral-950">{t.name}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-600">
                        {t.branch} · S{t.semester} · {t.academic_year || t.year}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 font-mono text-[11px] text-white">
                          #{t.rankNum}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-neutral-950">
                        {t.percentage}%
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-950 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete topper record?"
        description={`Remove "${deleteTarget?.name}" from Semester ${deleteTarget?.semester} rankings?`}
        confirmLabel="Delete Record"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
};

export default CreateTopper;
