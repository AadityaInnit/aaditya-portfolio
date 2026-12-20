/** Section opener: Roman numeral, Latin eyebrow, English title, optional lede. */
export function SectionHeading({
  numeral, latin, title, lede, id,
}: { numeral: string; latin: string; title: string; lede?: string; id: string }) {
  return (
    <header className="grid gap-6 border-t border-rule pt-10 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:pt-14">
      <div className="flex items-baseline gap-4 md:block">
        <span className="numeral block text-5xl leading-none text-accent md:text-7xl" aria-hidden>{numeral}</span>
        <p className="eyebrow md:mt-4">{latin}</p>
      </div>
      <div>
        <h2 id={id} className="text-[clamp(2.4rem,5.2vw,4.4rem)] leading-[1.02]">{title}</h2>
        {lede && <p className="mt-5 max-w-[40rem] text-lg text-muted md:text-xl">{lede}</p>}
      </div>
    </header>
  );
}
