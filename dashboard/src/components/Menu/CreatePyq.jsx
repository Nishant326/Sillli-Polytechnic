import React, { useState, useEffect } from "react";
import { Clock, Send, Loader2, ExternalLink, RefreshCw } from "lucide-react";
import axios from "../../config/axiosClient";
import { API_BASE_URL, BRANCH_CODES, resolveMediaUrl } from "../../lib/constants";
import { FileUploadZone, UploadProgressBar } from "../ui/FileUploadZone";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

const CreatePYQ = () => {
  const [pyq, setPyq] = useState({
    title: "",
    subject: "",
    semester: "",
    branch: "",
    session_year: "",
    year: "",
    pdf: null,
  });
  const [fileError, setFileError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [status, setStatus] = useState(null);

  const [filterBranch, setFilterBranch] = useState("CSE");
  const [filterSem, setFilterSem] = useState("1");
  const [rows, setRows] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchPyqs = async (branch, sem) => {
    setLoadingList(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/pyq/${branch}/${sem}`);
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch {
      setRows([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchPyqs(filterBranch, filterSem);
  }, [filterBranch, filterSem]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPyq((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (file) => {
    if (file.type !== "application/pdf") {
      setFileError("Please upload a valid PDF file.");
      return;
    }
    setFileError("");
    setPyq((prev) => ({ ...prev, pdf: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pyq.pdf) {
      setFileError("Please attach a question paper PDF.");
      return;
    }

    const formData = new FormData();
    formData.append("title", pyq.title);
    formData.append("subject", pyq.subject);
    formData.append("semester", pyq.semester);
    formData.append("branch", pyq.branch);
    formData.append("session_year", pyq.session_year);
    formData.append("year", pyq.year);
    formData.append("pdf", pyq.pdf);

    setSubmitting(true);
    setStatus(null);
    setUploadProgress(0);

    try {
      await axios.post(`${API_BASE_URL}/pyq`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setStatus({ type: "success", message: "Question paper uploaded successfully." });
      const b = pyq.branch;
      const s = pyq.semester;
      setPyq({
        title: "",
        subject: "",
        semester: "",
        branch: "",
        session_year: "",
        year: "",
        pdf: null,
      });
      if (b && s) {
        setFilterBranch(b);
        setFilterSem(String(s));
        fetchPyqs(b, s);
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to upload PYQ.",
      });
    } finally {
      setSubmitting(false);
      setTimeout(() => setUploadProgress(null), 600);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
          PYQ Archive
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Upload previous year semester question papers and inspect archived PDFs.
        </p>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <Clock className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Upload Question Paper
              </h3>
              <p className="text-xs text-neutral-500">End semester / supplementary</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="e.g. End Sem Exam Paper"
                value={pyq.title}
                onChange={handleChange}
                required
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                Subject
              </label>
              <input
                type="text"
                name="subject"
                placeholder="e.g. Operating Systems"
                value={pyq.subject}
                onChange={handleChange}
                required
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
              />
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
                  max="6"
                  value={pyq.semester}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Branch
                </label>
                <select
                  name="branch"
                  value={pyq.branch}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                >
                  <option value="">Branch...</option>
                  {BRANCH_CODES.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Session Year
                </label>
                <input
                  type="number"
                  name="session_year"
                  placeholder="e.g. 2024"
                  value={pyq.session_year}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                  Exam Year
                </label>
                <input
                  type="number"
                  name="year"
                  placeholder="e.g. 2024"
                  value={pyq.year}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
            </div>

            <FileUploadZone
              id="pyqPdfInput"
              accept=".pdf,application/pdf"
              file={pyq.pdf}
              onFileSelect={handleFileSelect}
              onClear={() => setPyq((prev) => ({ ...prev, pdf: null }))}
              label="Question Paper PDF"
              hint="Drag & drop a PDF file or click to browse"
              error={fileError}
            />

            <UploadProgressBar progress={uploadProgress} label="Uploading PYQ PDF..." />

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Upload PYQ
                </>
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Archived Papers
              </h3>
              <p className="text-xs text-neutral-500">
                {filterBranch} · Semester {filterSem}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={filterBranch}
                onChange={(e) => setFilterBranch(e.target.value)}
                className="h-9 rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 text-xs outline-none"
              >
                {BRANCH_CODES.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code}
                  </option>
                ))}
              </select>
              <select
                value={filterSem}
                onChange={(e) => setFilterSem(e.target.value)}
                className="h-9 rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 text-xs outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((s) => (
                  <option key={s} value={String(s)}>
                    Sem {s}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => fetchPyqs(filterBranch, filterSem)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 hover:border-neutral-950"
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
                  icon={Clock}
                  title="No question papers found"
                  description={`No archived papers exist for ${filterBranch} Semester ${filterSem}.`}
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Subject / Title</th>
                    <th className="px-5 py-3 font-medium">Year</th>
                    <th className="px-5 py-3 font-medium text-right">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {rows.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-950">{item.subject}</p>
                        <p className="text-xs text-neutral-500">{item.title}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-600">
                        {item.year}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <a
                          href={resolveMediaUrl(item.file_path)}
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

export default CreatePYQ;
