import { person } from "@/content/profile";

/**
 * Every hero has the same hierarchy: one headline (the name) and one button. The rest of each concept is
 * interactive scenery that supports the headline and does not compete with it.
 */
export function HeroTitle({ className = "", hidden = false }: { className?: string; hidden?: boolean }) {
  return (
    <h1 className={hidden ? "sr-only" : `hero-title ${className}`}>
      <span className="rise block" style={{ "--delay": "80ms" } as React.CSSProperties}>AADITYA</span>
      <span className="rise block pl-[0.06em]" style={{ "--delay": "220ms" } as React.CSSProperties}><em>Sameer</em></span>
      <span className="rise block" style={{ "--delay": "360ms" } as React.CSSProperties}>VICHARE</span>
    </h1>
  );
}

export function HeroEyebrow({ children }: { children?: React.ReactNode }) {
  return (
    <p className="eyebrow rise flex flex-wrap items-center gap-x-3 gap-y-1" style={{ "--delay": "0ms" } as React.CSSProperties}>
      <span className="text-accent">[ 2026 ]</span>
      <span>Materials science · Physics · Computation</span>
      {children}
    </p>
  );
}

export function HeroLede({ className = "" }: { className?: string }) {
  return (
    <p className={`rise max-w-[34rem] text-lg leading-snug text-muted md:text-xl ${className}`} style={{ "--delay": "520ms" } as React.CSSProperties}>
      {person.statement}
    </p>
  );
}

export function HeroButton({ label = "Open the folders" }: { label?: string }) {
  return (
    <a href="#work" className="btn-primary rise pointer-events-auto" style={{ "--delay": "680ms" } as React.CSSProperties}>
      {label} <span className="arrow" aria-hidden>→</span>
    </a>
  );
}

/** Small mono readout used by the simulated heroes (e.g. "T/Tc 0.52"). */
export function Readout({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`pointer-events-none font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-muted ${className}`} aria-hidden>
      {children}
    </div>
  );
}
