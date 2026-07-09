import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";

/**
 * CountUp — animates from 0 to `value` when scrolled into view.
 * Renders prefix + number + suffix. Preserves formatting.
 */
export default function CountUp({
  value,
  duration = 1.8,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
  format = null, // (n:number)=>string
}) {
  // Coerce to a safe finite number so a missing/invalid prop can never crash rendering.
  const safeValue = typeof value === "number" && Number.isFinite(value) ? value : 0;

  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => {
    const n = typeof v === "number" && Number.isFinite(v) ? v : 0;
    return format
      ? format(n)
      : n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  });
  const [text, setText] = useState(format ? format(0) : "0");

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, safeValue, {
      duration,
      ease: [0.2, 0.8, 0.2, 1],
    });
    const unsub = rounded.on("change", (v) => setText(v));
    return () => {
      controls.stop();
      unsub();
    };
  }, [inView, safeValue, duration, mv, rounded]);

  return (
    <motion.span ref={ref} className={className}>
      {prefix}
      {text}
      {suffix}
    </motion.span>
  );
}
