import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import { SYLLABUS_BRANCHES } from "../../lib/constants";
import { Reveal, StaggerGrid, StaggerItem } from "../../components/ui/MotionPrimitives";

function Hero() {
  return (
    <section className="bg-white">
      {/* Header Band */}
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500">
              About the Institution
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-[-0.035em] text-neutral-950 sm:text-5xl">
              Empowering future engineers with practical technical education.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              Silli Polytechnic, Silli is one of Jharkhand's leading diploma
              engineering institutes, approved by AICTE, New Delhi and
              affiliated with the Jharkhand University of Technology (JUT).
            </p>
          </Reveal>
        </div>
      </div>

      {/* Institutional Grid */}
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6 space-y-6">
            <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100">
              <img
                src="/media/images/SILLI_POLYTECHNIC-2.avif"
                alt="Silli Polytechnic Campus"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="aspect-[16/10] w-full object-cover grayscale contrast-110"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
                <ShieldCheck className="h-5 w-5 text-neutral-950" strokeWidth={1.75} />
                <p className="mt-3 text-sm font-semibold text-neutral-950">
                  AICTE Approved
                </p>
                <p className="mt-1 text-xs text-neutral-500">New Delhi, India</p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
                <Building2 className="h-5 w-5 text-neutral-950" strokeWidth={1.75} />
                <p className="mt-3 text-sm font-semibold text-neutral-950">
                  JUT Affiliated
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Since 2018 (prev. SBTE)
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
              Recognized excellence in diploma engineering.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-neutral-600">
              Recognized by the Government of Jharkhand, Silli Polytechnic has
              consistently focused on strong technical fundamentals, laboratory
              practice, and industry readiness. Previously affiliated with the
              State Board of Technical Education (SBTE), Jharkhand, the
              institute transitioned to Jharkhand University of Technology (JUT)
              in 2018.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-neutral-600">
              The institute offers 3-year full-time Diploma programs across five
              AICTE-approved engineering disciplines, designed to prepare
              students for core industry careers and higher technical studies.
            </p>

            <div className="pt-2">
              <Link
                to="/study_materials"
                className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                Explore Academic Resources
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Disciplines Offered */}
        <div className="mt-20 border-t border-neutral-200 pt-16">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
              Programs
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
              Five AICTE-Approved Disciplines
            </h2>
          </Reveal>

          <StaggerGrid className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SYLLABUS_BRANCHES.map((branch) => (
              <StaggerItem key={branch.code}>
                <Link
                  to={`/syllabus/${branch.slug}`}
                  className="group flex items-start gap-3.5 rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:border-neutral-950 hover:shadow-sm"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950"
                    strokeWidth={2}
                  />
                  <div>
                    <p className="text-sm font-semibold text-neutral-950">
                      {branch.name}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      3-Year Diploma · {branch.code}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </div>
    </section>
  );
}

export default Hero;
