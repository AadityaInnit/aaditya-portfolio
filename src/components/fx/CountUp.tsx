"use client";

import { useEffect, useState } from "react";
import { useInView } from "../Reveal";

/** A figure that counts up from zero the first time it is seen ("75th", "99.83", "0.957 ± 0.02"). Non-numeric text is shown as is. */
export function CountUp({ value, delay = 0, className = "", duration = 1600 }: { value: string; delay?: number; className?: string; duration?: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const m = value.match(/^([^\d]*)([\d.,]+)(.*)$/);
  const num = m ? parseFloat(m[2].replace(/,/g, "")) : NaN;
  const decimals = m && m[2].includes(".") ? m[2].split(".")[1].length : 0;
  const fmt = (x: number) => (m ? m[1] + (m[2].includes(",") ? Math.round(x).toLocaleString("en-US") : x.toFixed(decimals)) + m[3] : value);
  const [shown, setShown] = useState(Number.isFinite(num) ? fmt(0) : value);
  useEffect(() => {
    if (!seen || !Number.isFinite(num)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, start = 0;
    const dur = reduce ? 1 : duration;
    const step = (t: number) => {
      if (!start) start = t + delay;
      const x = Math.min(1, Math.max(0, (t - start) / dur));
      setShown(fmt(x >= 1 ? num : num * (1 - Math.pow(2, -10 * x))));
      if (x < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return (
    <span ref={ref} aria-label={value} className={className}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
