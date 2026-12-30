import type { ReactNode } from "react";

/** Common chrome for the in-page playgrounds: an eyebrow, a one-line honesty note, the stage, and controls. */
export function Frame({ title, note, children, controls, readout }: { title: string; note: string; children: ReactNode; controls?: ReactNode; readout?: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-[4px] border border-rule bg-surface">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule px-5 py-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em]"><span className="text-accent">Playground</span> · {title}</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{note}</p>
      </div>
      <div className="relative">{children}</div>
      {(controls || readout) && (
        <div className="flex flex-col gap-4 border-t border-rule px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">{controls}</div>
          {readout && <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{readout}</div>}
        </div>
      )}
    </figure>
  );
}

export function Slider({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <label className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
      <span className={greek(label)}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-32 accent-[var(--accent)]" />
      <span className="figure-mono w-14 tabular-nums normal-case">{fmt ? fmt(value) : value}</span>
    </label>
  );
}

export function Btn({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${active ? "border-ink bg-ink text-bg" : "border-rule hover:border-accent hover:text-accent"}`}>
      {children}
    </button>
  );
}

export function Stat({ k, v }: { k: string; v: ReactNode }) {
  return <span><span className={greek(k)}>{k}</span> <span className="figure-mono tabular-nums normal-case">{v}</span></span>;
}

/** Read a theme colour at draw time, so canvases follow the light/dark toggle. */
export const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Size a canvas to its box at device resolution and return a 2D context in CSS pixels. */
export function fitCanvas(c: HTMLCanvasElement) {
  const r = c.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) {
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
  }
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}

/** Uppercase styling would turn π into Π and μ into Μ; keep labels with symbols in their own case. */
const greek = (t: string) => (/[^\x00-\x7F]/.test(t) ? "normal-case" : "");
