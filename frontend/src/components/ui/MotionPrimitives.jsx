import { motion, useInView, useReducedMotion, useMotionValue, useSpring } from "motion/react";
import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react";

export const EASE_PREMIUM = [0.22, 1, 0.36, 1];

export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.42, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  delay = 0,
  y = 20,
  className = "",
  once = true,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: "some" }}
      transition={{ duration: 0.55, delay, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className = "", stagger = 0.065 }) {
  return (
    <div className={className}>
      {Children.map(children, (child, index) =>
        isValidElement(child) && child.type === StaggerItem
          ? cloneElement(child, { delay: (index % 4) * stagger })
          : child
      )}
    </div>
  );
}

export function StaggerItem({ children, className = "", delay = 0 }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -24px 0px" }}
      transition={{ delay: reduced ? 0 : delay, duration: reduced ? 0 : 0.58, ease: EASE_PREMIUM }}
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
  const isValidNumber = Number.isFinite(numericValue);
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 70, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView && isValidNumber) {
      motionVal.set(numericValue);
    }
  }, [inView, isValidNumber, numericValue, motionVal]);

  useEffect(() => {
    return springVal.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
  }, [springVal]);

  if (!isValidNumber) {
    return <span className={className}>—</span>;
  }

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function SkeletonCard({ className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-neutral-200 bg-white p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="h-10 w-10 rounded-xl skeleton-shimmer" />
        <div className="h-5 w-20 rounded-full skeleton-shimmer" />
      </div>
      <div className="h-5 w-3/4 rounded-md skeleton-shimmer mb-3" />
      <div className="h-4 w-1/2 rounded-md skeleton-shimmer mb-6" />
      <div className="flex gap-2">
        <div className="h-10 flex-1 rounded-xl skeleton-shimmer" />
        <div className="h-10 flex-1 rounded-xl skeleton-shimmer" />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_PREMIUM }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/70 px-6 py-16 text-center"
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-neutral-700 shadow-xs">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-base font-semibold tracking-tight text-neutral-950">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-neutral-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
