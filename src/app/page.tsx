import { Hero } from "@/components/Hero";
import BandExplorer from "@/components/lab/BandExplorer";
import { Catalogue, Plates } from "@/components/Plates";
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
            latin="Opera"
            title="Selected work"
            lede="Three projects shown as plates, with their own figures and the caveats they came with; the rest of the catalogue follows."
          />
          <Plates />
          <div className="mt-28">
            <Catalogue />
          </div>
        </Section>

        <Section id="laboratory">
          <SectionHeading
            id="laboratory-title"
            numeral="II"
            latin="Laboratorium"
            title="A band-structure bench"
            lede="Tight-binding models computed live in the browser: the SSH chain and its edge states, and two lattices across their Brillouin zones."
          />
          <div className="mt-14">
            <BandExplorer />
          </div>
        </Section>

        <Section id="curriculum">
          <SectionHeading id="curriculum-title" numeral="III" latin="Curriculum" title="Study and practice" />
          <Curriculum />
        </Section>

        <Section id="honours">
          <SectionHeading id="honours-title" numeral="IV" latin="Honores" title="Honours" />
          <Honours />
        </Section>

        <Section id="writing">
          <SectionHeading
            id="writing-title"
            numeral="V"
            latin="Scripta"
            title="Writing & essays"
            lede="Poems, prose and a TEDxYouth talk, kept in a codex that opens from the side."
          />
          <Scripta />
        </Section>

        <Section id="contact">
          <SectionHeading id="contact-title" numeral="VI" latin="Epistulae" title="Correspondence" />
          <Epistulae />
        </Section>
      </main>

      <footer className="mx-auto max-w-[84rem] px-5 pb-16 md:px-10">
        <div className="flex flex-col gap-3 border-t border-rule pt-8 font-sans text-[11px] uppercase tracking-[0.16em] text-muted md:flex-row md:justify-between">
          <p>© MMXXVI {person.name}</p>
          <p>Set in Cormorant Garamond, EB Garamond, Inter and IBM Plex Mono · built with Next.js</p>
        </div>
      </footer>
    </>
  );
}
