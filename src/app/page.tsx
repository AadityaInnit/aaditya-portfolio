import { Hero } from "@/components/Hero";
import { Catalogue } from "@/components/Catalogue";
import { WorkDeck } from "@/components/WorkDeck";
import { SectionHeading } from "@/components/SectionHeading";
import { Curriculum, Epistulae, Honours, Scripta } from "@/components/Sections";
import { SiteHeader } from "@/components/SiteHeader";
import { person } from "@/content/profile";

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
        <Hero />

        <Section id="work">
          <SectionHeading
            id="work-title"
            numeral="I"
            title="Selected work"
            lede="Three projects, one card at a time — keep scrolling to deal the deck. Flip a card for its caveats; click a figure to enlarge it."
          />
        </Section>
        <WorkDeck />
        <div className="mx-auto max-w-[84rem] px-5 pb-24 pt-20 md:px-10 md:pb-32">
          <Catalogue />
        </div>

        <Section id="curriculum">
          <SectionHeading id="curriculum-title" numeral="II" title="Study and practice" />
          <Curriculum />
        </Section>

        <Section id="honours">
          <SectionHeading id="honours-title" numeral="III" title="Honours" />
          <Honours />
        </Section>

        <Section id="writing">
          <SectionHeading
            id="writing-title"
            numeral="IV"
            title="Writing & essays"
            lede="Poems, prose and a TEDxYouth talk, kept in a codex that opens from the side."
          />
          <Scripta />
        </Section>

        <Section id="contact">
          <SectionHeading id="contact-title" numeral="V" title="Contact" />
          <Epistulae />
        </Section>
      </main>

      <footer className="mx-auto max-w-[84rem] px-5 pb-16 md:px-10">
        <div className="flex flex-col gap-3 border-t border-rule pt-8 font-sans text-[11px] uppercase tracking-[0.16em] text-muted md:flex-row md:justify-between">
          <p>© 2026 {person.name}</p>
          <p>Set in Cormorant Garamond, EB Garamond, Inter and IBM Plex Mono · built with Next.js</p>
        </div>
      </footer>
    </>
  );
}
