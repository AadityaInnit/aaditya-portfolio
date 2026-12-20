import { catalogue, plates } from "@/content/profile";
import { FigurePlate } from "./FigurePlate";
import { KymographSchematic } from "./KymographSchematic";

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-rule py-2">
      <dt className="eyebrow pt-[0.2rem]">{label}</dt>
      <dd className="font-serif text-[0.98rem]">{value}</dd>
    </div>
  );
}

export function Plates() {
  return (
    <div className="mt-16 space-y-28 md:mt-24 md:space-y-40">
      {plates.map((p, idx) => (
        <article key={p.id} id={p.id} aria-labelledby={`${p.id}-title`} className="scroll-mt-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            {/* text column */}
            <div className={`lg:col-span-5 ${idx % 2 === 1 ? "lg:order-2 lg:col-start-8" : ""}`}>
              <p className="eyebrow">Plate {p.numeral}</p>
              <h3 id={`${p.id}-title`} className="mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.04]">{p.title}</h3>
              <p className="mt-3 font-serif text-xl italic text-muted">{p.subtitle}</p>

              <dl className="mt-7">
                <Meta label="Date" value={p.date} />
                <Meta label="Medium" value={p.medium} />
                <Meta label="Provenance" value={p.provenance} />
              </dl>

              <p className="mt-7 leading-relaxed">{p.summary}</p>

              <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6">
                {p.findings.map((f) => (
                  <li key={f.label} className="border-l border-accent/60 pl-4">
                    <p className="numeral text-[1.7rem] leading-tight text-ink">{f.value}</p>
                    <p className="mt-1 font-sans text-[0.72rem] uppercase tracking-[0.12em] text-muted">{f.label}</p>
                    {f.note && <p className="mt-1 font-serif text-[0.9rem] leading-snug text-muted">{f.note}</p>}
                  </li>
                ))}
              </ul>

              <aside className="mt-8 border border-rule bg-surface/60 px-5 py-4">
                <p className="eyebrow text-accent">Nota bene</p>
                <p className="mt-2 font-serif text-[0.98rem] leading-relaxed">{p.honesty}</p>
              </aside>

              {p.link && (
                <p className="mt-6 font-sans text-sm">
                  <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="link-quiet">{p.link.label} ↗</a>
                </p>
              )}
            </div>

            {/* figure column */}
            <div className={`space-y-10 lg:col-span-7 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
              {p.schematic === "kymograph" && <KymographSchematic />}
              {p.figures[0] && <FigurePlate fig={p.figures[0]} label={`Fig. ${p.numeral}.1`} priority={idx === 0} />}
              {p.figures.length > 1 && (
                <div className="grid gap-8 sm:grid-cols-2">
                  {p.figures.slice(1).map((f, i) => <FigurePlate key={f.src} fig={f} label={`Fig. ${p.numeral}.${i + 2}`} />)}
                </div>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Further works as a catalogue index; each row expands (native <details>, no JS). */
export function Catalogue() {
  return (
    <div className="mt-28 md:mt-40">
      <div className="flex items-end justify-between gap-6 border-b border-ink/70 pb-3">
        <h3 className="text-3xl md:text-4xl">Catalogue of further works</h3>
        <p className="eyebrow hidden sm:block">Nos. IV–{catalogue.at(-1)?.no}</p>
      </div>
      <ol>
        {catalogue.map((c) => (
          <li key={c.no} className="border-b border-rule">
            <details className="group">
              <summary className="grid cursor-pointer list-none grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-5 marker:hidden md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_9rem_1.5rem]">
                <span className="numeral text-xl text-accent">{c.no}</span>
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
          </li>
        ))}
      </ol>
    </div>
  );
}
