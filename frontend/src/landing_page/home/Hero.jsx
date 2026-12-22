import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Bell, BookOpen, Award, Sparkles } from "lucide-react";
import { API_BASE_URL } from "../../lib/constants";
import { AnimatedCounter, EASE_PREMIUM } from "../../components/ui/MotionPrimitives";

const Hero = () => {
  const [student, setStudent] = useState(null);
  const [noticeCount, setNoticeCount] = useState(null);
  const [topperCount, setTopperCount] = useState(null);
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/auth/me`, { withCredentials: true })
      .then((res) => setStudent(res.data?.user || null))
      .catch(() => setStudent(null));

    axios
      .get(`${API_BASE_URL}/notice`)
      .then((res) => {
        if (Array.isArray(res.data)) setNoticeCount(res.data.length);
      })
      .catch(() => setNoticeCount(null));

    axios
      .get(`${API_BASE_URL}/topper`)
      .then((res) => {
        if (Array.isArray(res.data)) setTopperCount(res.data.length);
      })
      .catch(() => setTopperCount(null));
  }, []);

  const firstName = student?.name ? student.name.split(" ")[0] : null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-neutral-200 bg-white bg-grid-light"
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pt-20">
        {/* Welcome / Status Pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-950" />
            {firstName ? (
              <span>
                Welcome back, <strong className="text-neutral-950">{firstName}</strong>
                {student?.branch ? ` · ${student.branch}` : ""}
                {student?.semester ? ` · Sem ${student.semester}` : ""}
              </span>
            ) : (
              <span>Silli Polytechnic · Student Portal</span>
            )}
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
            <Sparkles className="h-3 w-3" />
            AICTE Approved · JUT Ranchi
          </span>
        </motion.div>

        {/* Main Hero Split */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_PREMIUM }}
              className="text-4xl font-semibold tracking-[-0.04em] text-neutral-950 sm:text-5xl lg:text-[62px] lg:leading-[1.03]"
            >
              Engineering clarity for every semester at Silli Polytechnic.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_PREMIUM }}
              className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg"
            >
              One calm, organized workspace for your official college circulars,
              branch syllabi, lecture notes, previous year question papers, and
              academic achievers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_PREMIUM }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                to="/study_materials"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-medium text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98]"
              >
                <BookOpen className="h-4 w-4" />
                Browse Study Materials
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/notice"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 text-sm font-medium text-neutral-900 transition-all hover:border-neutral-950 hover:bg-neutral-50 active:scale-[0.98]"
              >
                <Bell className="h-4 w-4" />
                Latest Notices
              </Link>
            </motion.div>

            {/* Real Metrics Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: EASE_PREMIUM }}
              className="mt-12 grid grid-cols-2 gap-6 border-t border-neutral-200 pt-8 sm:grid-cols-4"
            >
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  <AnimatedCounter value={5} />
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  Departments
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  {noticeCount !== null ? (
                    <AnimatedCounter value={noticeCount} />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  Active Notices
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  {topperCount !== null ? (
                    <AnimatedCounter value={topperCount} />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  Listed Toppers
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  <AnimatedCounter value={6} />
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  Semesters
                </p>
              </div>
            </motion.div>
          </div>

          {/* Monochrome Campus Visual Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE_PREMIUM }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-950 p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-900">
                <motion.img
                  style={{ y: imageY }}
                  src="/media/images/SILLI_POLYTECHNIC-1.avif"
                  alt="Silli Polytechnic Campus"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-[112%] w-full object-cover grayscale contrast-115"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-300">
                      Campus · Est. Jharkhand
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      Silli Polytechnic, Ranchi
                    </p>
                  </div>
                  <Link
                    to="/topper"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-medium text-neutral-950 transition-transform hover:scale-105"
                  >
                    <Award className="h-3.5 w-3.5" />
                    Toppers
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
