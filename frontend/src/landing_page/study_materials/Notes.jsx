import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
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

function Notes() {
  const { branchName, semester } = useParams();
  const [notesData, setNotesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/notes/${branchName}/${semester}`)
      .then((res) => {
        setNotesData(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setNotesData([]);
        } else {
          setError("Could not fetch notes from the server.");
        }
      })
      .finally(() => setLoading(false));
  }, [branchName, semester]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notesData;
    return notesData.filter(
      (n) =>
        (n.title || "").toLowerCase().includes(q) ||
        (n.subject || "").toLowerCase().includes(q) ||
        String(n.unit || "").toLowerCase().includes(q)
    );
  }, [notesData, query]);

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
                <BookOpen className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  Lecture Notes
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
                placeholder="Filter by subject or title..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={BookOpen} title="Unable to load notes" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No notes found"
            description={
              query
                ? "No lecture notes match your search term."
                : `No lecture notes have been uploaded yet for ${branchName} Semester ${semester}.`
            }
          />
        ) : (
          <StaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((note) => {
              const fileUrl = resolveMediaUrl(note.file_path);
              return (
                <StaggerItem key={note.id}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:border-neutral-950 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.16)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                        {note.subject}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-neutral-400">
                        Unit {note.unit}
                      </span>
                    </div>

                    <h2 className="mt-4 text-base font-semibold tracking-tight text-neutral-950">
                      {note.title}
                    </h2>

                    <div className="mt-auto grid grid-cols-2 gap-2.5 pt-6">
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-950 hover:bg-neutral-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </a>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-neutral-950 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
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

export default Notes;
