import { Scramble } from "./fx/Scramble";
import { Reveal } from "./Reveal";

/** Section opener in the reference layout: bracketed numeral in the accent, a big bold caps title, optional lede. */
export function SectionHeading({ numeral, title, lede, id }: { numeral: string; title: string; lede?: string; id: string }) {
  return (
    <header className="grid gap-6 border-t border-rule pt-8 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:pt-10">
      <Reveal>
        <span className="numeral block text-sm md:pt-3" aria-hidden>[ {numeral} ]</span>
      </Reveal>
      <div>
        <Reveal delay={90}>
          <h2 id={id} className="text-[clamp(2.4rem,6vw,5.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]"><Scramble text={title.toUpperCase()} /></h2>
        </Reveal>
        {lede && (
          <Reveal delay={180}>
            <p className="mt-6 max-w-[42rem] text-lg leading-snug text-muted md:text-xl">{lede}</p>
          </Reveal>
        )}
      </div>
    </header>
  );
}
