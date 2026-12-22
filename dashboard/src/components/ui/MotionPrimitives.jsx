import { motion, useInView, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

export const EASE_PREMIUM = [0.22, 1, 0.36, 1];

export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className = "", stagger = 0.05 }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: stagger },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: EASE_PREMIUM },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ value, suffix = "", className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const numericValue = Number(value);
  const isValid = value !== null && value !== undefined && Number.isFinite(numericValue);
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 75, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView && isValid) {
      motionVal.set(numericValue);
    }
  }, [inView, isValid, numericValue, motionVal]);

  useEffect(() => {
    return springVal.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
  }, [springVal]);

  if (!isValid) return <span className={className}>—</span>;

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatusBanner({ status, onDismiss }) {
  if (!status?.message) return null;
  const isError = status.type === "error";
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
        isError
          ? "border-neutral-900 bg-neutral-100 text-neutral-950"
          : "border-neutral-950 bg-neutral-950 text-white"
      }`}
    >
      <span>{status.message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className={`text-xs underline underline-offset-2 ${
            isError ? "text-neutral-600" : "text-neutral-300"
          }`}
        >
          Dismiss
        </button>
      )}
    </motion.div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 shadow-xs">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-sm font-semibold tracking-tight text-neutral-950">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-neutral-500">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
