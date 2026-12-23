import React, { useState, useEffect, useMemo } from "react";
import {
  Bell,
  Send,
  ExternalLink,
  Search,
  RotateCcw,
  Loader2,
  RefreshCw,
} from "lucide-react";
import axios from "../../config/axiosClient";
import { API_BASE_URL, formatDate, resolveMediaUrl } from "../../lib/constants";
import { FileUploadZone, UploadProgressBar } from "../ui/FileUploadZone";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

const CreateNotice = () => {
  const [notice, setNotice] = useState({
    title: "",
    description: "",
    pdf: null,
  });
  const [fileError, setFileError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [status, setStatus] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [existing, setExisting] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [query, setQuery] = useState("");

  const fetchNotices = async () => {
    setLoadingList(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/notice`);
      setExisting(Array.isArray(res.data) ? res.data : []);
    } catch {
      setExisting([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNotice((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (file) => {
    if (file.type !== "application/pdf") {
      setFileError("Only PDF files are accepted.");
      return;
    }
    setFileError("");
    setNotice((prev) => ({ ...prev, pdf: file }));
  };

  const resetForm = () => {
    setNotice({ title: "", description: "", pdf: null });
    setFileError("");
    setConfirmReset(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notice.pdf) {
      setFileError("Please attach a PDF file before publishing.");
      return;
    }

    const formData = new FormData();
    formData.append("title", notice.title);
    formData.append("description", notice.description);
    formData.append("pdf", notice.pdf);

    setSubmitting(true);
    setStatus(null);
    setUploadProgress(0);

    try {
      await axios.post(`${API_BASE_URL}/notice`, formData, {
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setStatus({ type: "success", message: "Notice published successfully." });
      resetForm();
      fetchNotices();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to publish notice.",
      });
    } finally {
      setSubmitting(false);
      setTimeout(() => setUploadProgress(null), 600);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return existing;
    return existing.filter(
      (n) =>
        (n.title || "").toLowerCase().includes(q) ||
        (n.description || "").toLowerCase().includes(q)
    );
  }, [existing, query]);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
            Notice Management
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Publish official college PDF circulars and review existing notices.
          </p>
        </div>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Card */}
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between border-b border-neutral-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
                <Bell className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-neutral-950">
                  Create Notice
                </h3>
                <p className="text-xs text-neutral-500">PDF attachment required</p>
              </div>
            </div>
            {(notice.title || notice.description || notice.pdf) && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Notice Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Semester Exam Schedule 2026"
                value={notice.title}
                onChange={handleChange}
                required
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Description
              </label>
              <textarea
                name="description"
                placeholder="Brief details about this announcement..."
                value={notice.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none resize-none transition-all focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>

            <FileUploadZone
              id="noticePdfInput"
              accept=".pdf,application/pdf"
              file={notice.pdf}
              onFileSelect={handleFileSelect}
              onClear={() => setNotice((prev) => ({ ...prev, pdf: null }))}
              label="Notice PDF Document"
              hint="Drag & drop a PDF file or click to browse"
              error={fileError}
            />

            <UploadProgressBar progress={uploadProgress} label="Uploading notice PDF..." />

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Publish Notice
                </>
              )}
            </button>
          </form>
        </section>

        {/* Existing Notices Table */}
        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Published Notices
              </h3>
              <p className="text-xs text-neutral-500">
                {filtered.length} total circular{filtered.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter notices..."
                  className="h-9 w-44 rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-xs outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <button
                type="button"
                onClick={fetchNotices}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 hover:border-neutral-950 hover:text-neutral-950"
                aria-label="Refresh notices"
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
                  icon={Bell}
                  title="No notices found"
                  description="Upload a notice PDF using the form to get started."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Title</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-950 line-clamp-1">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-neutral-500 line-clamp-1">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-500 whitespace-nowrap">
                        {formatDate(item.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <a
                          href={resolveMediaUrl(item.pdf_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-800 hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                        >
                          PDF
                          <ExternalLink className="h-3 w-3" />
                        </a>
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
        open={confirmReset}
        title="Clear notice draft?"
        description="This will remove the entered title, description, and selected PDF file from the form."
        confirmLabel="Clear Form"
        onConfirm={resetForm}
        onCancel={() => setConfirmReset(false)}
      />
    </PageTransition>
  );
};

export default CreateNotice;
