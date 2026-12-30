"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { MacFolder, type FolderHover, type FolderImage, type FolderLabel, type FolderOpening } from "./MacFolder";

export type RowLayout = "diagonal" | "horizontal";
export type RowMovement = "inertia" | "drift" | "none";

export type FolderRowProps = {
  /** Items: one folder per CMS entry. */
  items: Project[];
  image?: FolderImage;
  layout?: RowLayout;
  /** Folder width in px (shrinks on narrow screens). */
  size?: number;
  /** Stage height in px. */
  height?: number;
  /** Extra space between folders, px. */
  gap?: number;
  /** Highlight the centred folder and settle on it when the row comes to rest. */
  center?: boolean;
  hover?: FolderHover;
  movement?: RowMovement;
  click?: "open" | "navigate";
  opening?: FolderOpening;
  label?: FolderLabel;
  index?: boolean;
  morph?: boolean;
  /** Angle of the diagonal in degrees (negative rises to the right). */
  angle?: number;
  className?: string;
  ariaLabel?: string;
  showControls?: boolean;
};

const FRICTION = 3.2; // 1/s, exponential decay of the throw
const DRIFT = 0.22; // folders/s
const DRAG_SLOP = 6; // px before a press becomes a drag

/**
 * An infinite row of folders along a diagonal. Drag or flick it and it coasts with inertia; scrolling the
 * page past it adds a little momentum too (without capturing the scroll). Positions wrap modulo the item
 * count, so the row never ends. Transforms are written straight to the DOM each frame; React only hears
 * about the centred folder when it changes.
 */
export function FolderRow({
  items, image = "inside", layout = "diagonal", size = 210, height = 560, gap = 28, center = true,
  hover = "peek", movement = "inertia", click = "open", opening = "fan", label = "below", index = true,
  morph = true, angle = -24, className = "", ariaLabel = "Projects", showControls = true,
}: FolderRowProps) {
  const n = items.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef({ x: 0, v: 0, target: null as number | null, dragging: false, pressX: 0, pressY: 0, lastX: 0, lastT: 0, moved: 0, hovered: false, visible: true, w: 1200 });
  const [centerIdx, setCenterIdx] = useState(0);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [eff, setEff] = useState(size);
  const [reduced, setReduced] = useState(false);
  const centerRef = useRef(0);
  const openRef = useRef<string | null>(null);
  useEffect(() => { openRef.current = openSlug; }, [openSlug]);

  const step = eff * (layout === "diagonal" ? 0.78 : 1) + gap;
  const rad = layout === "diagonal" ? (angle * Math.PI) / 180 : 0;

  // responsive folder size + reduced motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const w = stageRef.current?.clientWidth ?? window.innerWidth;
      st.current.w = w;
      setEff(Math.round(Math.min(size, Math.max(120, w * 0.36))));
      setReduced(mq.matches);
    };
    sync();
    window.addEventListener("resize", sync);
    mq.addEventListener("change", sync);
    return () => { window.removeEventListener("resize", sync); mq.removeEventListener("change", sync); };
  }, [size]);

  const goTo = useCallback((i: number) => {
    const s = st.current;
    // nearest equivalent of i to the current position
    const base = Math.round(s.x / n) * n + i;
    const options = [base - n, base, base + n];
    s.target = options.reduce((a, b) => (Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a));
    s.v = 0;
  }, [n]);

  // animation loop
  useEffect(() => {
    if (!n) return;
    let raf = 0;
    let last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const s = st.current;
      const still = reduced || movement === "none";
      if (!s.dragging) {
        if (s.target !== null) {
          const d = s.target - s.x;
          s.x += d * Math.min(1, dt * (reduced ? 60 : 9));
          if (Math.abs(d) < 0.001) { s.x = s.target; s.target = null; }
        } else if (!still) {
          s.x += s.v * dt;
          s.v *= Math.exp(-FRICTION * dt);
          const drifting = movement === "drift" && !s.hovered && !openRef.current && s.visible;
          if (drifting) s.x += DRIFT * dt;
          else if (center && Math.abs(s.v) < 0.35) {
            // settle onto the nearest folder
            const r = Math.round(s.x);
            s.x += (r - s.x) * Math.min(1, dt * 6);
            if (Math.abs(r - s.x) < 0.0005) s.x = r;
          }
        }
      }
      layoutItems();
      raf = requestAnimationFrame(frame);
    };
    const layoutItems = () => {
      const s = st.current;
      const half = n / 2;
      const span = s.w / 2 / Math.max(0.3, Math.cos(rad)) + step;
      let best = 0, bestD = Infinity;
      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        let rel = (((i - s.x) % n) + n) % n;
        if (rel >= half) rel -= n;
        const d = rel * step;
        const px = d * Math.cos(rad);
        const py = d * Math.sin(rad);
        const fade = Math.max(0, Math.min(1, (span - Math.abs(d)) / (step * 1.2)));
        el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px), ${(-Math.abs(rel) * 30).toFixed(1)}px)`;
        el.style.opacity = fade.toFixed(3);
        el.style.zIndex = String(1000 - Math.round(rel * 10) - (openRef.current === items[i].slug ? -2000 : 0));
        el.style.visibility = fade <= 0 ? "hidden" : "visible";
        if (Math.abs(rel) < bestD) { bestD = Math.abs(rel); best = i; }
      }
      if (best !== centerRef.current) { centerRef.current = best; setCenterIdx(best); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [n, step, rad, movement, center, reduced, items]);

  // page scroll adds momentum while the row is on screen
  useEffect(() => {
    if (movement !== "inertia" || reduced) return;
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { st.current.visible = e.isIntersecting; });
    io.observe(el);
    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      const s = st.current;
      if (!s.visible || s.dragging || openRef.current) return;
      s.target = null;
      s.v = Math.max(-6, Math.min(6, s.v + dy * 0.004));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [movement, reduced]);

  // horizontal wheel / trackpad swipes move the row
  useEffect(() => {
    const el = stageRef.current;
    if (!el || movement === "none") return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const s = st.current;
      s.target = null;
      s.x += e.deltaX / step;
      s.v = e.deltaX / step * 30;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [movement, step]);

  // pointer drag with velocity
  const along = (dx: number, dy: number) => dx * Math.cos(rad) + dy * Math.sin(rad);
  const onPointerDown = (e: React.PointerEvent) => {
    if (movement === "none" || e.button !== 0) return;
    const s = st.current;
    s.pressX = e.clientX; s.pressY = e.clientY; s.lastX = along(e.clientX, e.clientY); s.lastT = performance.now(); s.moved = 0;
    s.dragging = false; s.target = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!(e.buttons & 1) || movement === "none") return;
    const dist = Math.hypot(e.clientX - s.pressX, e.clientY - s.pressY);
    if (!s.dragging && dist > DRAG_SLOP && Math.abs(e.clientX - s.pressX) > Math.abs(e.clientY - s.pressY) * 0.6) {
      s.dragging = true;
      // capture only once it is a drag, so plain clicks still reach the folder under the pointer
      stageRef.current?.setPointerCapture?.(e.pointerId);
      stageRef.current?.setAttribute("data-dragging", "true");
    }
    if (!s.dragging) return;
    const a = along(e.clientX, e.clientY);
    const now = performance.now();
    const dx = a - s.lastX;
    const dt = Math.max(1, now - s.lastT) / 1000;
    s.x -= dx / step;
    s.v = 0.75 * (-dx / step / dt) + 0.25 * s.v;
    s.moved = dist;
    s.lastX = a; s.lastT = now;
  };
  const endDrag = () => {
    const s = st.current;
    if (!s.dragging) return;
    s.dragging = false;
    s.v = Math.max(-14, Math.min(14, s.v));
    stageRef.current?.setAttribute("data-dragging", "false");
    if (openRef.current) setOpenSlug(null);
  };
  // a drag must not count as a click on whatever was under the pointer
  const onClickCapture = (e: React.MouseEvent) => {
    if (st.current.moved > DRAG_SLOP) { e.preventDefault(); e.stopPropagation(); st.current.moved = 0; }
  };

  const toggle = (i: number) => {
    const slug = items[i].slug;
    if (openSlug === slug) { setOpenSlug(null); return; }
    setOpenSlug(slug);
    goTo(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setOpenSlug(null); goTo((centerRef.current + 1) % n); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setOpenSlug(null); goTo((centerRef.current - 1 + n) % n); }
    else if (e.key === "Escape") setOpenSlug(null);
  };

  // close on outside click
  useEffect(() => {
    if (!openSlug) return;
    const onDoc = (e: MouseEvent) => { if (!stageRef.current?.contains(e.target as Node)) setOpenSlug(null); };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [openSlug]);

  if (!n) return null;

  return (
    <div className={`relative ${className}`}>
      <div
        ref={stageRef}
        className="row-stage"
        data-layout={layout}
        data-dragging="false"
        style={{ height: Math.min(height, Math.round(eff * 2.9)) }}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onPointerEnter={() => { st.current.hovered = true; }}
        onPointerLeave={() => { st.current.hovered = false; }}
      >
        <div className="row-plane">
          {items.map((p, i) => (
            <div
              key={p.slug}
              ref={(el) => { itemRefs.current[i] = el; }}
              className="row-item"
              data-center={center && i === centerIdx}
              data-open={openSlug === p.slug}
              data-dim={!!openSlug && openSlug !== p.slug}
              aria-hidden={Math.abs(i - centerIdx) > 3 && Math.abs(i - centerIdx) < n - 3 ? true : undefined}
            >
              <div className="row-item-inner">
                <MacFolder
                  project={p}
                  size={eff}
                  open={openSlug === p.slug}
                  onToggle={() => toggle(i)}
                  hover={hover}
                  opening={opening}
                  label={label}
                  index={index}
                  image={image}
                  click={click}
                  morph={morph}
                  tabbable={i === centerIdx}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      {showControls && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-between px-4 md:px-8">
          <button type="button" onClick={() => { setOpenSlug(null); goTo((centerIdx - 1 + n) % n); }} className="pointer-events-auto rounded-full border border-rule bg-bg/70 px-3 py-2 font-mono text-xs backdrop-blur hover:border-accent hover:text-accent" aria-label="Previous project">←</button>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted" aria-live="polite">
            <span className="text-accent">[{String(items[centerIdx].index).padStart(2, "0")} / {String(n).padStart(2, "0")}]</span>
            <span className="ml-3 hidden sm:inline">{items[centerIdx].title}</span>
          </p>
          <button type="button" onClick={() => { setOpenSlug(null); goTo((centerIdx + 1) % n); }} className="pointer-events-auto rounded-full border border-rule bg-bg/70 px-3 py-2 font-mono text-xs backdrop-blur hover:border-accent hover:text-accent" aria-label="Next project">→</button>
        </div>
      )}
    </div>
  );
}
