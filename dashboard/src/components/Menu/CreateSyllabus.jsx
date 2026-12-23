import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Send,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import axios from "../../config/axiosClient";
import { API_BASE_URL, SYLLABUS_BRANCHES, resolveMediaUrl } from "../../lib/constants";
import { FileUploadZone, UploadProgressBar } from "../ui/FileUploadZone";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

const CreateSyllabus = () => {
  const [syllabus, setSyllabus] = useState({
    title: "",
    semester: "",
    year: "",
    branch: "",
    pdf: null,
  });
  const [fileError, setFileError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [status, setStatus] = useState(null);

  const [browseBranch, setBrowseBranch] = useState(SYLLABUS_BRANCHES[0].value);
  const [rows, setRows] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchSyllabus = async (branch) => {
    setLoadingList(true);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/syllabus/${encodeURIComponent(branch)}`
      );
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch {
      setRows([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchSyllabus(browseBranch);
  }, [browseBranch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSyllabus((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (file) => {
    if (file.type !== "application/pdf") {
      setFileError("Please upload a valid PDF file.");
      return;
    }
    setFileError("");
    setSyllabus((prev) => ({ ...prev, pdf: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!syllabus.pdf) {
      setFileError("Please attach a syllabus PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("title", syllabus.title);
    formData.append("semester", syllabus.semester);
    formData.append("year", syllabus.year);
    formData.append("branch", syllabus.branch);
    formData.append("pdf", syllabus.pdf);

    setLoading(true);
    setStatus(null);
    setUploadProgress(0);

    try {
      await axios.post(`${API_BASE_URL}/syllabus`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setStatus({ type: "success", message: "Syllabus uploaded successfully." });
      const uploadedBranch = syllabus.branch;
      setSyllabus({ title: "", semester: "", year: "", branch: "", pdf: null });
      if (uploadedBranch) {
        setBrowseBranch(uploadedBranch);
        fetchSyllabus(uploadedBranch);
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.error || error.message,
      });
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(null), 600);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
          Syllabus Management
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Upload department curriculum PDFs and inspect records by branch.
        </p>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <BookOpen className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Upload Syllabus
              </h3>
              <p className="text-xs text-neutral-500">JUT / AICTE curriculum PDF</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Syllabus Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="e.g. CSE 5th Sem Revised Syllabus"
                value={syllabus.title}
                onChange={handleChange}
                required
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Branch
              </label>
              <select
                name="branch"
                value={syllabus.branch}
                onChange={handleChange}
                required
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
              >
                <option value="">Select branch...</option>
                {SYLLABUS_BRANCHES.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Semester
                </label>
                <input
                  type="number"
                  name="semester"
                  placeholder="1 - 6"
                  min="1"
                  max="8"
                  value={syllabus.semester}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Year
                </label>
                <input
                  type="text"
                  name="year"
                  placeholder="e.g. 2026"
                  value={syllabus.year}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
            </div>

            <FileUploadZone
              id="syllabusPdfInput"
              accept=".pdf,application/pdf"
              file={syllabus.pdf}
              onFileSelect={handleFileSelect}
              onClear={() => setSyllabus((prev) => ({ ...prev, pdf: null }))}
              label="Syllabus PDF"
              hint="Drag & drop a PDF file or click to browse"
              error={fileError}
            />

            <UploadProgressBar progress={uploadProgress} label="Uploading syllabus PDF..." />

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Save Syllabus
                </>
              )}
            </button>
          </form>
        </section>

        {/* Browser Table */}
        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Existing Syllabus Records
              </h3>
              <p className="text-xs text-neutral-500">
                Browse uploaded files per department
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={browseBranch}
                onChange={(e) => setBrowseBranch(e.target.value)}
                className="h-9 max-w-[210px] rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 text-xs outline-none focus:border-neutral-950"
              >
                {SYLLABUS_BRANCHES.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => fetchSyllabus(browseBranch)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 hover:border-neutral-950"
                aria-label="Refresh syllabus list"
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
            ) : rows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={BookOpen}
                  title="No syllabus found"
                  description="No curriculum PDFs are currently stored for the selected department."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Title</th>
                    <th className="px-5 py-3 font-medium">Sem</th>
                    <th className="px-5 py-3 font-medium">Year</th>
                    <th className="px-5 py-3 font-medium text-right">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {rows.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5 font-medium text-neutral-950">
                        {item.title}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-600">
                        S{item.semester}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-500">
                        {item.year}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <a
                          href={resolveMediaUrl(item.pdf_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-800 hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                        >
                          View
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
    </PageTransition>
  );
};

export default CreateSyllabus;
