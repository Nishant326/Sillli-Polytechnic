import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  Download,
  ExternalLink,
  Search,
} from "lucide-react";
import { API_BASE_URL, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

function Pyq() {
  const { branchName, semester } = useParams();
  const [pyqData, setPyqData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/pyq/${branchName}/${semester}`)
      .then((res) => {
        setPyqData(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setPyqData([]);
        } else {
          setError("Could not fetch question papers from the server.");
        }
      })
      .finally(() => setLoading(false));
  }, [branchName, semester]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pyqData;
    return pyqData.filter(
      (p) =>
        (p.subject || "").toLowerCase().includes(q) ||
        (p.title || "").toLowerCase().includes(q) ||
        String(p.year || "").includes(q) ||
        String(p.session_year || "").includes(q)
    );
  }, [pyqData, query]);

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            to="/study_materials"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Study Materials
          </Link>

          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-white">
                <Clock className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  Previous Year Questions
                </h1>
                <p className="mt-0.5 font-mono text-xs text-neutral-500">
                  {branchName} · Semester {semester}
                </p>
              </div>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subject or year..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} className="p-4" />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Clock} title="Unable to load question papers" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No question papers found"
            description={
              query
                ? "No papers match your search."
                : `No previous year question papers have been uploaded yet for ${branchName} Semester ${semester}.`
            }
          />
        ) : (
          <StaggerGrid className="overflow-hidden rounded-2xl border border-neutral-200 bg-white divide-y divide-neutral-200">
            {filtered.map((paper) => {
              const fileUrl = resolveMediaUrl(paper.file_path);
              return (
                <StaggerItem key={paper.id}>
                  <motion.div
                    whileHover={{ backgroundColor: "rgba(250,250,250,1)" }}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 min-w-[60px] items-center justify-center rounded-xl bg-neutral-950 px-3 font-mono text-sm font-semibold text-white">
                        {paper.year}
                      </div>
                      <div>
                        <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                          {paper.subject}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600">
                            {paper.title}
                          </span>
                          {paper.session_year && (
                            <span className="font-mono text-[11px] text-neutral-400">
                              Session {paper.session_year}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-950"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </a>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-neutral-950 px-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </a>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </div>
    </PageTransition>
  );
}

export default Pyq;
