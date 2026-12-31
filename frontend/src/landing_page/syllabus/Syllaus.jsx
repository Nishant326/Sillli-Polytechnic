import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import { ArrowLeft, BookOpen, Download, ExternalLink, FileText } from "lucide-react";
import { API_BASE_URL, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  StaggerGrid,
  StaggerItem,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

export default function Syllabus() {
  const { branchName } = useParams();
  const [syllabusData, setSyllabusData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/syllabus/${encodeURIComponent(branchName)}`)
      .then((res) => {
        setSyllabusData(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setSyllabusData([]);
        } else {
          setError("Unable to load syllabus from the server.");
        }
      })
      .finally(() => setLoading(false));
  }, [branchName]);

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Departments
          </Link>

          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-white">
              <BookOpen className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                Official Curriculum
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                {branchName}
              </h1>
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
          <EmptyState icon={BookOpen} title="Connection error" description={error} />
        ) : syllabusData.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No syllabus uploaded yet"
            description={`Official syllabus PDFs for ${branchName} will appear here once published by the administration.`}
          />
        ) : (
          <StaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {syllabusData.map((item) => {
              const pdfUrl = resolveMediaUrl(item.pdf_path);
              return (
                <StaggerItem key={item.id}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:border-neutral-950 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.16)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-950">
                        <FileText className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.semester && (
                          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-neutral-700">
                            Sem {item.semester}
                          </span>
                        )}
                        {item.year && (
                          <span className="font-mono text-[11px] text-neutral-400">
                            {item.year}
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="mt-5 text-lg font-semibold tracking-tight text-neutral-950">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-neutral-500">
                      Official curriculum PDF for {item.branch}.
                    </p>

                    <div className="mt-auto grid grid-cols-2 gap-2.5 pt-6">
                      <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-950"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </a>
                      <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-neutral-950 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save PDF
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
