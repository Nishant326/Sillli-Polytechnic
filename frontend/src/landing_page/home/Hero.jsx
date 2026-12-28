import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Bell, BookOpen, Award, Sparkles } from "lucide-react";
import { API_BASE_URL } from "../../lib/constants";
import { AnimatedCounter } from "../../components/ui/MotionPrimitives";
import { CollegeMorphMark } from "../../components/ui/CollegeMorphMark";

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const [student, setStudent] = useState(null);
  const [noticeCount, setNoticeCount] = useState(null);
  const [topperCount, setTopperCount] = useState(null);
  const sectionRef = useRef(null);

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

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        clearProps: "transform",
      }).from(
        ".hero-visual",
        {
          y: 24,
          opacity: 0,
          scale: 0.97,
          duration: 0.78,
          stagger: 0.12,
          clearProps: "transform",
        },
        "-=0.45"
      );

      // GSAP ScrollTrigger parallax on campus image
      gsap.to(".hero-campus-img", {
        y: 36,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const firstName = student?.name ? student.name.split(" ")[0] : null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-neutral-200 bg-white bg-grid-light"
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pt-16">
        {/* Welcome / Status Pill */}
        <div className="hero-stagger mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-tight text-black shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-950" />
            {firstName ? (
              <span>
                Welcome back, {firstName}
                {student?.branch ? ` · ${student.branch}` : ""}
                {student?.semester ? ` · Sem ${student.semester}` : ""}
              </span>
            ) : (
              <span>Silli Polytechnic · Student Portal</span>
            )}
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-600">
            <Sparkles className="h-3 w-3" />
            AICTE Approved · JUT Ranchi
          </span>
        </div>

        {/* Main Hero Split */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <h1 className="hero-stagger text-4xl font-semibold tracking-tight text-black sm:text-5xl lg:text-[62px] lg:leading-[1.04]">
              Engineering clarity for every semester at Silli Polytechnic.
            </h1>

            <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              One focused, modern workspace for official college circulars,
              branch syllabi, lecture notes, previous year question papers,
              campus festivals, galleries, and alumni.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/study_materials"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold tracking-tight text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98]"
              >
                <BookOpen className="h-4 w-4" />
                Browse Study Materials
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/notice"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 text-sm font-semibold tracking-tight text-black transition-all hover:border-neutral-950 hover:bg-neutral-50 active:scale-[0.98]"
              >
                <Bell className="h-4 w-4" />
                Latest Notices
              </Link>
            </div>

            {/* Real Metrics Strip */}
            <div className="hero-stagger mt-12 grid grid-cols-2 gap-6 border-t border-neutral-200 pt-8 sm:grid-cols-4">
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-black sm:text-3xl">
                  <AnimatedCounter value={5} />
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-600">
                  Departments
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-black sm:text-3xl">
                  {noticeCount !== null ? (
                    <AnimatedCounter value={noticeCount} />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-600">
                  Active Notices
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-black sm:text-3xl">
                  {topperCount !== null ? (
                    <AnimatedCounter value={topperCount} />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-600">
                  Listed Toppers
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tracking-tight text-black sm:text-3xl">
                  <AnimatedCounter value={6} />
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-600">
                  Semesters
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: GSAP MorphSVG Monogram + Campus Frame */}
          <div className="lg:col-span-5 space-y-4">
            <div className="hero-visual">
              <CollegeMorphMark compact />
            </div>

            <div className="hero-visual relative overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-950 p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)]">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-neutral-900">
                <img
                  src="/media/images/SILLI_POLYTECHNIC-1.avif"
                  alt="Silli Polytechnic Campus"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="hero-campus-img h-[118%] -mt-[4%] w-full object-cover grayscale contrast-115"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-300">
                      Campus · Jharkhand
                    </p>
                    <p className="mt-0.5 text-sm font-semibold tracking-tight text-white">
                      Silli Polytechnic, Ranchi
                    </p>
                  </div>
                  <Link
                    to="/topper"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold tracking-tight text-black transition-transform hover:scale-105"
                  >
                    <Award className="h-3.5 w-3.5" />
                    Toppers
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
