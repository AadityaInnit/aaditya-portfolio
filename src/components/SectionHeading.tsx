import { Reveal } from "./Reveal";

/** Section opener: Roman numeral, title, optional lede. */
export function SectionHeading({ numeral, title, lede, id }: { numeral: string; title: string; lede?: string; id: string }) {
  return (
    <header className="grid gap-6 border-t border-rule pt-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:pt-14">
      <Reveal>
        <span className="numeral block text-5xl leading-none text-accent md:text-7xl" aria-hidden>{numeral}</span>
      </Reveal>
      <div>
        <Reveal delay={90}>
          <h2 id={id} className="text-[clamp(2.4rem,5.2vw,4.4rem)] leading-[1.02]">{title}</h2>
        </Reveal>
        {lede && (
          <Reveal delay={180}>
            <p className="mt-5 max-w-[40rem] text-lg text-muted md:text-xl">{lede}</p>
          </Reveal>
        )}
      </div>
    </header>
  );
}
