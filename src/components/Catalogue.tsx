import { catalogue } from "@/content/profile";
import { Reveal } from "./Reveal";

/** Further works as a catalogue index; each row expands (native <details>, no JS). */
export function Catalogue() {
  return (
    <div id="catalogue" className="scroll-mt-24">
      <div className="flex items-end justify-between gap-6 border-b border-ink/70 pb-3">
        <h3 className="text-3xl md:text-4xl">Other projects</h3>
        <p className="eyebrow hidden sm:block">{catalogue.length} entries · click to expand</p>
      </div>
      <ol>
        {catalogue.map((c, i) => (
          <Reveal as="li" delay={i * 50} key={c.no} className="border-b border-rule">
            <details className="group">
              <summary className="grid cursor-pointer list-none grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-5 marker:hidden md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_9rem_1.5rem]">
                <span className="font-mono text-sm text-accent">{String(i + 4).padStart(2, "0")}</span>
                <span className="font-display text-[1.45rem] leading-tight transition-colors group-hover:text-accent">{c.title}</span>
                <span className="hidden font-serif italic text-muted md:block">{c.context}</span>
                <span className="hidden text-right font-sans text-xs uppercase tracking-[0.14em] text-muted md:block">{c.date}</span>
                <span aria-hidden className="text-right font-sans text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="grid gap-3 pb-7 md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)] md:gap-4">
                <span />
                <div>
                  <p className="font-serif italic text-muted md:hidden">{c.context} · {c.date}</p>
                  <p className="max-w-[42rem] leading-relaxed">{c.note}</p>
                  {c.href && (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="link-quiet mt-3 inline-block font-sans text-sm">Repository ↗</a>
                  )}
                </div>
                <p className="font-sans text-xs uppercase tracking-[0.14em] text-muted md:pt-1.5">{c.medium}</p>
              </div>
            </details>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
