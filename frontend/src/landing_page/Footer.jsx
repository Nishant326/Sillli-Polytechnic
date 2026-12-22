import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { SYLLABUS_BRANCHES } from "../lib/constants";

function Footer() {
  return (
    <footer className="mt-20 border-t border-neutral-900 bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-neutral-950">
                <GraduationCap className="h-5 w-5" strokeWidth={2} />
              </div>
              <div>
                <p className="text-base font-semibold tracking-tight text-white">
                  Silli Polytechnic
                </p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                  Ranchi · Jharkhand
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-neutral-400">
              AICTE-approved diploma engineering institution affiliated with
              Jharkhand University of Technology (JUT), dedicated to practical
              technical education across five core engineering disciplines.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-neutral-300">
              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
              Silli, Ranchi, Jharkhand
            </div>
          </div>

          {/* Portal Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Portal
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <Link to="/home" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About Institute
                </Link>
              </li>
              <li>
                <Link to="/notice" className="transition-colors hover:text-white">
                  Notices
                </Link>
              </li>
              <li>
                <Link to="/events" className="transition-colors hover:text-white">
                  Events & Festivals
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition-colors hover:text-white">
                  Event Gallery
                </Link>
              </li>
              <li>
                <Link
                  to="/study_materials"
                  className="transition-colors hover:text-white"
                >
                  Study Materials
                </Link>
              </li>
              <li>
                <Link to="/topper" className="transition-colors hover:text-white">
                  Academic Toppers
                </Link>
              </li>
              <li>
                <Link to="/alumni" className="transition-colors hover:text-white">
                  Alumni Network
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition-colors hover:text-white">
                  Student Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Departments */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Departments
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              {SYLLABUS_BRANCHES.map((branch) => (
                <li key={branch.code}>
                  <Link
                    to={`/syllabus/${branch.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {branch.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Official
            </h3>
            <p className="text-sm leading-relaxed text-neutral-400">
              Visit the official college portal for admission notifications,
              campus updates, and administrative contacts.
            </p>
            <a
              href="https://sillipoly.edu.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-white hover:text-neutral-950"
            >
              sillipoly.edu.in
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Silli Polytechnic. All rights reserved.</p>
          <p>AICTE Approved · Affiliated to Jharkhand University of Technology</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
