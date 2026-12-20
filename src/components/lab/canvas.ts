"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import { useTheme } from "@/lib/useTheme";

export type Palette = { bg: string; ink: string; muted: string; rule: string; accent: string; gilt: string; mat: string; font: string };

/** Theme colours from the CSS custom properties; recomputed when the theme changes. */
export function usePalette(): Palette {
  const theme = useTheme();
  return useMemo(() => {
    if (typeof window === "undefined" || !theme) {
      return { bg: "#0d0b09", ink: "#ede5d5", muted: "#a89c87", rule: "#2f2820", accent: "#d9774a", gilt: "#c9a45c", mat: "#1c1712", font: "11px ui-monospace, monospace" };
    }
    const cs = getComputedStyle(document.documentElement);
    const v = (n: string) => cs.getPropertyValue(n).trim();
    // canvas fonts cannot resolve var(): read the concrete family next/font generated
    const font = `11px ${v("--font-plex-mono") || "ui-monospace"}, ui-monospace, monospace`;
    return { bg: v("--bg"), ink: v("--ink"), muted: v("--muted"), rule: v("--rule"), accent: v("--accent"), gilt: v("--gilt"), mat: v("--mat"), font };
  }, [theme]);
}

/** CSS size of an element, tracked with ResizeObserver. */
export function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize((s) => (Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Size the backing store for the device pixel ratio and return a context in CSS pixels. */
export function prepare(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return ctx;
}

export type Frame = { x: number; y: number; w: number; h: number; x0: number; x1: number; y0: number; y1: number };
export const sx = (f: Frame, v: number) => f.x + ((v - f.x0) / (f.x1 - f.x0)) * f.w;
export const sy = (f: Frame, v: number) => f.y + f.h - ((v - f.y0) / (f.y1 - f.y0)) * f.h;

/** Frame, ticks and labels in the instrument style. */
export function drawAxes(
  ctx: CanvasRenderingContext2D, f: Frame, p: Palette,
  o: { xTicks?: { v: number; label: string }[]; yTicks?: number[]; xLabel?: string; yLabel?: string; zeroLine?: boolean },
) {
  ctx.save();
  ctx.strokeStyle = p.rule;
  ctx.lineWidth = 1;
  ctx.strokeRect(f.x + 0.5, f.y + 0.5, f.w, f.h);
  ctx.font = p.font;
  ctx.fillStyle = p.muted;
  if (o.zeroLine && f.y0 < 0 && f.y1 > 0) {
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(f.x, sy(f, 0));
    ctx.lineTo(f.x + f.w, sy(f, 0));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const t of o.xTicks ?? []) {
    const x = sx(f, t.v);
    ctx.beginPath();
    ctx.moveTo(x + 0.5, f.y);
    ctx.lineTo(x + 0.5, f.y + f.h);
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillText(t.label, x, f.y + f.h + 6);
  }
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const t of o.yTicks ?? []) {
    const y = sy(f, t);
    ctx.beginPath();
    ctx.moveTo(f.x - 4, y + 0.5);
    ctx.lineTo(f.x, y + 0.5);
    ctx.stroke();
    ctx.fillText(Number.isInteger(t) ? `${t}` : t.toFixed(1), f.x - 7, y);
  }
  if (o.xLabel) {
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(o.xLabel, f.x + f.w / 2, f.y + f.h + 22);
  }
  if (o.yLabel) {
    ctx.save();
    ctx.translate(f.x - 38, f.y + f.h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(o.yLabel, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/** Evenly spaced "nice" ticks covering [lo, hi]. */
export function niceTicks(lo: number, hi: number, target = 5): number[] {
  const span = hi - lo;
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= target + 1) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

/** Candlelight colour map: umber → sinopia → amber → ivory (sequential, monotone in lightness). */
const STOPS: [number, [number, number, number]][] = [
  [0, [18, 13, 9]], [0.22, [64, 30, 16]], [0.45, [148, 58, 28]], [0.68, [212, 128, 62]], [0.86, [236, 192, 120]], [1, [248, 238, 214]],
];
export function candlelight(t: number): [number, number, number] {
  const x = Math.min(1, Math.max(0, t));
  for (let i = 1; i < STOPS.length; i++) {
    const [t1, c1] = STOPS[i];
    const [t0, c0] = STOPS[i - 1];
    if (x <= t1) {
      const f = (x - t0) / (t1 - t0);
      return [c0[0] + (c1[0] - c0[0]) * f, c0[1] + (c1[1] - c0[1]) * f, c0[2] + (c1[2] - c0[2]) * f];
    }
  }
  return STOPS[STOPS.length - 1][1];
}
