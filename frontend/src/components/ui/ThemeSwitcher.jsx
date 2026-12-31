import React from "react";
import { motion } from "motion/react";
import { Contrast, CircuitBoard } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export function ThemeSwitcher({ className = "", idPrefix = "nav" }) {
  const { theme, setTheme } = useTheme();

  const options = [
    { key: "bw", label: "B&W", icon: Contrast },
    { key: "color", label: "Circuit", icon: CircuitBoard },
  ];

  return (
    <div
      className={`theme-switcher inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100/80 p-0.5 ${className}`}
      role="group"
      aria-label="Select visual theme"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => setTheme(opt.key)}
            aria-pressed={active}
            className={`relative inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              active
                ? "text-white"
                : "text-neutral-600 hover:text-neutral-950"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${idPrefix}-theme-thumb`}
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="theme-switcher-thumb absolute inset-0 rounded-full bg-neutral-950"
              />
            )}
            <Icon className="relative z-10 h-3 w-3" strokeWidth={2} />
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
