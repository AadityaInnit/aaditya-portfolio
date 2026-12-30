import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CountUp } from "@/components/fx/CountUp";
import { Lightbox } from "@/components/fx/Lightbox";
import { Scramble } from "@/components/fx/Scramble";
import { Tilt } from "@/components/fx/Tilt";
import { KymographSchematic } from "@/components/KymographSchematic";
import { Playground } from "@/components/playgrounds";
import { Reveal } from "@/components/Reveal";
import { SiteHeader } from "@/components/SiteHeader";
import { projectBySlug, projects, sheetName, type Sheet } from "@/content/projects";
import { person } from "@/content/profile";
import { asset } from "@/lib/asset";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  return p ? { title: p.title, description: p.summary.slice(0, 180) } : {};
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) notFound();

  const i = projects.findIndex((x) => x.slug === slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const photos = p.sheets.map((s, k) => ({ s, k })).filter((x): x is { s: Extract<Sheet, { kind: "photo" }>; k: number } => x.s.kind === "photo");
  const notes = p.sheets.filter((s): s is Extract<Sheet, { kind: "note" }> => s.kind === "note");
  const [lead, ...rest] = photos;

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-[84rem] px-5 pb-24 pt-28 outline-none md:px-10 md:pt-32">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/#work" transitionTypes={["nav-back"]} className="font-mono text-xs uppercase tracking-[0.18em] text-muted hover:text-accent">
            ← All folders
          </Link>
          <p className="font-mono text-xs uppercase tracking-[0.18em]">
            <span className="text-accent">Project [{pad(p.index)} / {pad(projects.length)}]</span>
            <span className="ml-3 text-muted">{p.category}</span>
          </p>
        </nav>

        <header className="mt-12 grid gap-8 md:mt-16 md:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] md:items-end">
          <div>
            <Scramble as="h1" text={p.title} duration={1100} className="block text-[clamp(2.6rem,7vw,6.2rem)] leading-[0.92] tracking-[-0.05em]" />
            <p className="mt-5 font-serif text-2xl italic leading-snug text-muted md:text-3xl">{p.subtitle}</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule pt-5 text-sm md:grid-cols-1">
            <div><dt className="eyebrow">When</dt><dd className="mt-1 font-mono text-[13px]">{p.date}</dd></div>
            <div><dt className="eyebrow">Medium</dt><dd className="mt-1 font-mono text-[13px]">{p.medium}</dd></div>
            <div className="col-span-2 md:col-span-1"><dt className="eyebrow">Context</dt><dd className="mt-1 leading-snug">{p.context}</dd></div>
          </dl>
        </header>

        {/* The folder's sheets, in the same order; each photo carries the shared-element name it had in the folder. */}
        {lead && (
          <section aria-label="Figures" className="mt-14 md:mt-20">
            <figure>
              <div className="mat">
                <ViewTransition name={sheetName(p.slug, lead.k)} share="morph" default="none">
                  <div><Lightbox src={asset(lead.s.src)} alt={lead.s.alt} width={lead.s.w} height={lead.s.h} className="mx-auto max-h-[78svh] w-auto rounded-[3px] object-contain" /></div>
                </ViewTransition>
              </div>
              {lead.s.caption && <figcaption className="mt-3 max-w-[48rem] font-serif text-lg italic text-muted">{lead.s.caption}</figcaption>}
            </figure>
            {rest.length > 0 && (
              <div className={`mt-6 grid gap-6 ${rest.length > 3 ? "columns-1 sm:columns-2 lg:columns-3 [&>figure]:mb-6 block" : "sm:grid-cols-2"}`}>
                {rest.map(({ s, k }) => (
                  <figure key={k} className="break-inside-avoid">
                    <div className="overflow-hidden rounded-[3px] border border-rule bg-mat">
                      <ViewTransition name={sheetName(p.slug, k)} share="morph" default="none">
                        <div><Lightbox src={asset(s.src)} alt={s.alt} width={s.w} height={s.h} className="h-auto w-full" /></div>
                      </ViewTransition>
                    </div>
                    {s.caption && <figcaption className="mt-2 text-sm leading-snug text-muted">{s.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}

        {p.playground && (
          <section aria-label="Interactive illustration" className="mt-14 md:mt-20">
            <Reveal><Playground kind={p.playground} /></Reveal>
          </section>
        )}

        {p.schematic === "kymograph" && (
          <section aria-label="Pipeline schematic" className="mt-14 md:mt-20">
            <KymographSchematic />
          </section>
        )}

        <section className="mt-16 grid gap-12 md:mt-24 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
          <p className="eyebrow md:pt-2">Summary</p>
          <div className="max-w-[46rem] space-y-8">
            <p className="dropcap text-xl leading-relaxed md:text-[1.35rem]">{p.summary}</p>
            {p.points && p.points.length > 0 && (
              <ul className="space-y-2.5">
                {p.points.map((pt, k) => (
                  <Reveal as="li" key={pt} delay={Math.min(k, 8) * 60} className="flex gap-3">
                    <span aria-hidden className="mt-[0.75em] h-px w-4 shrink-0 bg-accent" />
                    <span>{pt}</span>
                  </Reveal>
                ))}
              </ul>
            )}
          </div>

          {p.findings && p.findings.length > 0 && (
            <>
              <p className="eyebrow md:pt-2">Findings</p>
              <dl className="grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule sm:grid-cols-2">
                {p.findings.map((f, k) => (
                  <div key={f.label} className="bg-bg p-6">
                    <dt className="eyebrow">{f.label}</dt>
                    <dd className="figure-mono mt-3 text-3xl leading-none md:text-4xl"><CountUp value={f.value} delay={k * 120} /></dd>
                    {f.note && <dd className="mt-3 text-sm leading-snug text-muted">{f.note}</dd>}
                  </div>
                ))}
              </dl>
            </>
          )}

          {notes.length > 0 && (
            <>
              <p className="eyebrow md:pt-2">In the folder</p>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {notes.map((n, k) => (
                  <Reveal as="li" key={n.title} delay={k * 90}>
                    <Tilt max={10} className="rounded-[4px] bg-[#fbfaf7] p-5 font-mono text-[13px] leading-relaxed text-[#1b1d1e] shadow-[0_14px_30px_-18px_rgb(0_0_0/0.6)]">
                      <p className="mb-2 font-sans text-base font-bold tracking-tight">{n.title}</p>
                      {n.lines.map((l) => <p key={l}>{l}</p>)}
                    </Tilt>
                  </Reveal>
                ))}
              </ul>
            </>
          )}

          {p.honesty && (
            <>
              <p className="eyebrow md:pt-2">Caveats</p>
              <p className="max-w-[46rem] border-l-2 border-accent pl-5 font-serif text-xl italic leading-relaxed text-muted">{p.honesty}</p>
            </>
          )}

          {p.links && p.links.length > 0 && (
            <>
              <p className="eyebrow md:pt-2">Links</p>
              <ul className="flex flex-wrap gap-3">
                {p.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-rule px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors hover:border-accent hover:text-accent">
                      {l.label} <span aria-hidden>↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <nav aria-label="More projects" className="mt-24 grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule sm:grid-cols-2">
          {[{ q: prev, dir: "Previous", t: "nav-back" }, { q: next, dir: "Next", t: "nav-forward" }].map(({ q, dir, t }) => (
            <Link key={dir} href={`/work/${q.slug}/`} transitionTypes={[t]} className={`group relative overflow-hidden bg-bg p-7 transition-colors hover:bg-surface ${dir === "Next" ? "sm:text-right" : ""}`}>
              <span aria-hidden className={`absolute inset-y-0 w-1 bg-accent transition-transform duration-500 ${dir === "Next" ? "right-0 origin-right" : "left-0 origin-left"} scale-y-0 group-hover:scale-y-100`} />
              <span className="eyebrow">{dir} · <span className="text-accent">[{pad(q.index)}]</span></span>
              <span className="mt-3 block text-2xl font-bold leading-tight tracking-[-0.03em] group-hover:text-accent md:text-3xl">{q.title}</span>
              <span className="mt-1 block text-sm text-muted">{q.category} · {q.date}</span>
            </Link>
          ))}
        </nav>
      </main>
      <footer className="mx-auto max-w-[84rem] px-5 pb-12 md:px-10">
        <p className="border-t border-rule pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">© 2026 {person.name}</p>
      </footer>
    </>
  );
}
