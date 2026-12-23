import React, { useEffect, useState } from "react";
import axios from "../../config/axiosClient";
import {
  Users,
  Check,
  X,
  Trash2,
  Send,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL, BRANCH_CODES } from "../../lib/constants";
import { FileUploadZone, UploadProgressBar } from "../ui/FileUploadZone";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

function ManageAlumni() {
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
    is_featured: false,
    photo: null,
  });
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [status, setStatus] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAlumni = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/alumni?status=all`);
      setAlumni(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAlumni([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumni();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    setProgress(0);

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== "") fd.append(k, v);
    });
    fd.append("status", "Approved");

    try {
      await axios.post(`${API_BASE_URL}/alumni`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setStatus({ type: "success", message: "Alumni profile added." });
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
        is_featured: false,
        photo: null,
      });
      fetchAlumni();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to add alumni profile.",
      });
    } finally {
      setSubmitting(false);
      setTimeout(() => setProgress(null), 500);
    }
  };

  const updateStatus = async (id, nextStatus) => {
    try {
      await axios.patch(`${API_BASE_URL}/alumni/${id}/status`, {
        status: nextStatus,
      });
      setStatus({ type: "success", message: `Marked profile as ${nextStatus}.` });
      fetchAlumni();
    } catch {
      setStatus({ type: "error", message: "Could not update alumni status." });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`${API_BASE_URL}/alumni/${deleteTarget.id}`);
      setStatus({ type: "success", message: "Alumni profile deleted." });
      setDeleteTarget(null);
      fetchAlumni();
    } catch {
      setStatus({ type: "error", message: "Delete failed." });
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
          Alumni Management
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Add verified graduates or approve/reject student-submitted alumni profiles.
        </p>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Add Alumni Profile
              </h3>
              <p className="text-xs text-neutral-500">Published immediately</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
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
                placeholder="Batch Year *"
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
                placeholder="Company"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Job Role"
                value={form.job_role}
                onChange={(e) => setForm({ ...form, job_role: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
            </div>
            <input
              type="text"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />
            <input
              type="url"
              placeholder="LinkedIn URL (optional)"
              value={form.linkedin_url}
              onChange={(e) =>
                setForm({ ...form, linkedin_url: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />
            <textarea
              rows={2}
              placeholder="Short introduction..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm outline-none resize-none"
            />
            <textarea
              rows={2}
              placeholder="Achievements & milestones..."
              value={form.achievements}
              onChange={(e) =>
                setForm({ ...form, achievements: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm outline-none resize-none"
            />
            <FileUploadZone
              id="alumniPhotoInput"
              accept="image/*"
              file={form.photo}
              onFileSelect={(file) => setForm({ ...form, photo: file })}
              onClear={() => setForm({ ...form, photo: null })}
              label="Profile Photo (optional)"
              previewType="image"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
              />
              Mark as Featured Alumni
            </label>
            <UploadProgressBar progress={progress} label="Uploading portrait..." />
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Save Alumni Profile
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-200 p-5">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Alumni Records ({alumni.length})
              </h3>
              <p className="text-xs text-neutral-500">Approve, reject, or remove</p>
            </div>
            <button
              type="button"
              onClick={fetchAlumni}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 hover:border-neutral-950"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            ) : alumni.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Users}
                  title="No alumni profiles yet"
                  description="Add verified alumni or review pending graduate submissions here."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Graduate</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {alumni.map((a) => (
                    <tr key={a.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-950">{a.name}</p>
                        <p className="text-xs text-neutral-500">
                          {a.branch} · {a.graduation_year}
                          {a.company ? ` · ${a.company}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                          {a.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {a.status !== "Approved" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(a.id, "Approved")}
                              title="Approve"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-950 hover:text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {a.status === "Pending" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(a.id, "Rejected")}
                              title="Reject"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-950 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(a)}
                            title="Delete"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-950 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
        title="Delete alumni profile?"
        description={`"${deleteTarget?.name}" will be permanently deleted.`}
        confirmLabel="Delete Profile"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
}

export default ManageAlumni;
