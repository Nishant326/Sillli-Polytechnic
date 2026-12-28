import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { useTheme } from "../../context/ThemeContext";

gsap.registerPlugin(MorphSVGPlugin);

/**
 * Adapts the GSAP MorphSVGPlugin.convertToPath() docs demo
 * for Silli Polytechnic, Ranchi (Triangle, Square, Circle -> S, P, R).
 */
export function CollegeMorphMark({ className = "", compact = false }) {
  const svgRef = useRef(null);
  const { theme } = useTheme();
  const isColor = theme === "color";

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // Convert SVG primitives (<polygon>, <rect>, <circle>) into <path> elements
      // so MorphSVGPlugin can smoothly interpolate every vertex and curve.
      MorphSVGPlugin.convertToPath(
        svgEl.querySelectorAll(".morph-circle, .morph-rect, .morph-polygon")
      );

      const shapes = svgEl.querySelectorAll(".morph-shape");

      if (prefersReduced) {
        gsap.set(svgEl.querySelector(".shape-s"), { morphSVG: "#sp-letter-s" });
        gsap.set(svgEl.querySelector(".shape-p"), { morphSVG: "#sp-letter-p" });
        gsap.set(svgEl.querySelector(".shape-r"), { morphSVG: "#sp-letter-r" });
        return;
      }

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.1,
        delay: 0.45,
        yoyo: true,
        defaults: { ease: "power2.inOut", duration: 0.85 },
      });

      tl.to(svgEl.querySelector(".shape-s"), { morphSVG: "#sp-letter-s" })
        .to(svgEl.querySelector(".shape-p"), { morphSVG: "#sp-letter-p" }, "-=0.5")
        .to(svgEl.querySelector(".shape-r"), { morphSVG: "#sp-letter-r" }, "-=0.5")
        .to(
          shapes,
          {
            scale: 1.03,
            transformOrigin: "center center",
            duration: 0.35,
            stagger: 0.06,
            yoyo: true,
            repeat: 1,
          },
          "+=0.25"
        );
    }, svgRef);

    return () => ctx.revert();
  }, []);

  const grad1Start = isColor ? "#818cf8" : "#404040";
  const grad1End = isColor ? "#4f46e5" : "#000000";
  const grad2Start = isColor ? "#2dd4bf" : "#262626";
  const grad2End = isColor ? "#0f766e" : "#000000";
  const grad3Start = isColor ? "#6366f1" : "#525252";
  const grad3End = isColor ? "#1e1b4b" : "#0a0a0a";

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-neutral-200 bg-white ${
        compact ? "p-4" : "p-6 sm:p-8"
      } ${className}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
          MorphSVG · Live Emblem
        </span>
        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10px] font-medium text-neutral-700">
          S · P · R
        </span>
      </div>

      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 760 260"
        className="w-full h-auto"
        role="img"
        aria-label="Animated Silli Polytechnic Ranchi monogram morphing from geometric shapes"
      >
        <defs>
          <linearGradient
            id="sp-grad-1"
            x1="140"
            y1="220"
            x2="260"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor={grad1Start} />
            <stop offset="1" stopColor={grad1End} />
          </linearGradient>

          <linearGradient
            id="sp-grad-2"
            x1="310"
            y1="40"
            x2="450"
            y2="220"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor={grad2Start} />
            <stop offset="1" stopColor={grad2End} />
          </linearGradient>

          <radialGradient
            id="sp-grad-3"
            cx="560"
            cy="100"
            r="140"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor={grad3Start} />
            <stop offset="1" stopColor={grad3End} />
          </radialGradient>

          {/* Target letterform paths (S · P · R) hidden inside <defs> */}
          <g id="sp-letters">
            {/* S */}
            <path
              id="sp-letter-s"
              d="M251 74c-11-12-28-19-49-19-34 0-58 18-58 44 0 28 24 38 54 44 26 5 36 10 36 22 0 12-13 21-33 21-19 0-34-8-44-21l-22 18c15 19 37 30 66 30 38 0 64-19 64-48 0-29-22-40-56-47-24-5-33-9-33-20 0-11 11-17 26-17 15 0 26 6 34 15l15-22z"
            />
            {/* P */}
            <path
              id="sp-letter-p"
              d="M322 57v154h33v-56h34c38 0 62-21 62-49s-24-49-62-49h-67zm33 27h30c20 0 32 9 32 22s-12 22-32 22h-30V84z"
            />
            {/* R */}
            <path
              id="sp-letter-r"
              d="M500 57v154h33v-55h27l35 55h37l-39-60c21-8 33-25 33-45 0-28-23-49-61-49h-65zm33 27h29c19 0 31 8 31 22 0 13-12 22-31 22h-29V84z"
            />
          </g>
        </defs>

        {/* Starting primitive shapes converted to <path> via MorphSVGPlugin.convertToPath() */}
        <polygon
          className="morph-polygon morph-shape shape-s"
          fill="url(#sp-grad-1)"
          points="146,204 202,68 258,204"
        />
        <rect
          className="morph-rect morph-shape shape-p"
          fill="url(#sp-grad-2)"
          x="322"
          y="72"
          width="124"
          height="124"
          rx="12"
        />
        <circle
          className="morph-circle morph-shape shape-r"
          fill="url(#sp-grad-3)"
          cx="562"
          cy="134"
          r="64"
        />
      </svg>

      <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
        <p className="text-xs font-semibold tracking-tight text-black">
          Silli Polytechnic, Ranchi
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-500">
          Est. Jharkhand
        </p>
      </div>
    </div>
  );
}
