import React from "react";

/**
 * Custom geometric vector crest for Silli Polytechnic, Ranchi.
 * variant="dark"  -> black/accent badge with white emblem (for light backgrounds)
 * variant="light" -> white badge with black emblem (for dark backgrounds)
 */
export function SilliPolyLogo({ size = 38, variant = "dark", className = "" }) {
  const isLight = variant === "light";

  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200 ${
        isLight
          ? "bg-white text-black shadow-sm"
          : "bg-neutral-950 text-white shadow-sm"
      } ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className="h-full w-full"
        role="img"
        aria-label="Silli Polytechnic emblem"
      >
        <path
          d="M15 20.5L32 11L49 20.5V41.5C49 49.2 32 54.5 32 54.5C32 54.5 15 49.2 15 41.5V20.5Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeOpacity="0.92"
        />
        <path
          d="M32 18.5L41.5 23.2L32 28L22.5 23.2L32 18.5Z"
          fill="currentColor"
        />
        <text
          x="32"
          y="42.5"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="Inter, system-ui, -apple-system, sans-serif"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="-0.5"
        >
          SP
        </text>
        <line
          x1="22.5"
          y1="47"
          x2="41.5"
          y2="47"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.5"
        />
      </svg>
    </div>
  );
}
