import { About, OffHours, Ticker, Work } from "@/components/HomeSections";
import { HeroSwitcher } from "@/components/heroes/HeroSwitcher";
import { SectionHeading } from "@/components/SectionHeading";
import { Curriculum, Epistulae, Honours, Scripta } from "@/components/Sections";
import { SiteHeader } from "@/components/SiteHeader";
import { person } from "@/content/profile";
import { projects } from "@/content/projects";

function Section({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-[84rem] scroll-mt-20 px-5 py-24 md:px-10 md:py-32">
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSwitcher />
        <Ticker />

        <section id="work" aria-labelledby="work-title" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-[84rem] px-5 md:px-10">
            <SectionHeading
              id="work-title"
              numeral="I"
              title="Selected work"
              lede={`${projects.length} folders: research, engineering, computing, outreach, writing and music. Everything inside stays tucked away until you open it.`}
            />
          </div>
          <Work />
        </section>

        <Section id="about">
          <SectionHeading id="about-title" numeral="II" title="About" />
          <About />
        </Section>

        <Section id="curriculum">
          <SectionHeading id="curriculum-title" numeral="III" title="Study and practice" />
          <Curriculum />
        </Section>

        <Section id="honours">
          <SectionHeading id="honours-title" numeral="IV" title="Honours" />
          <Honours />
        </Section>

        <Section id="writing">
          <SectionHeading
            id="writing-title"
            numeral="V"
            title="Writing & essays"
            lede="Poems, prose and a TEDxYouth talk, kept in a codex that opens from the side."
          />
          <Scripta />
        </Section>

        <Section id="off-hours">
          <SectionHeading id="off-hours-title" numeral="VI" title="Off the clock" lede="Go-karts, electronic music, and the Java programs that started it all." />
          <OffHours />
        </Section>

        <Section id="contact">
          <SectionHeading id="contact-title" numeral="VII" title="Contact" />
          <Epistulae />
        </Section>
      </main>

      <footer className="mx-auto max-w-[84rem] px-5 pb-16 md:px-10">
        <div className="flex flex-col gap-3 border-t border-rule pt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted md:flex-row md:justify-between">
          <p>Portfolio · 2026 <span className="text-accent">/</span> {person.name}</p>
          <p>Materials science · Physics · Computation</p>
          <p>Set in Inter, EB Garamond and IBM Plex Mono · Next.js</p>
        </div>
      </footer>
    </>
  );
}
