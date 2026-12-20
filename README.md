# Aaditya Sameer Vichare — portfolio

A static, single-page portfolio built with Next.js 16, TypeScript and Tailwind 4, in a
"chiaroscuro editorial" style: museum-catalogue plates for projects, a light/dark (Lux/Umbra)
toggle, a writing codex, and a scroll-pinned project deck: the first section holds the page while
three project cards stack onto the screen, then releases it.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to out/ (runs the writing ingest first)
```

## What is where

| Path | Contents |
| --- | --- |
| `src/content/profile.ts` | Every biographical fact, each tagged with its source (`[CV]`, `[PF]` technical portfolio, `[MIC]` hackathon README, `[QKB]` qkernel-bench README). |
| `src/content/writing.ts` | Writing index: CV-listed pieces plus whatever `scripts/ingest-writing.mjs` finds in `sources/writing/`. |
| `src/components/WorkDeck.tsx` | The pinned project deck (sticky stage, stacked cards, flip-for-caveats, figure switcher). Falls back to a plain list under `prefers-reduced-motion`. |
| `public/figures/` | Figures taken from the project repositories, converted to WebP. |

## Adding writing

Drop `.md`, `.txt` or `.html` files into `sources/writing/{shack,tedx,other}/` and rebuild.
Optional front matter: `title`, `date`, `venue`, `kind`, `form: verse`, `excerpt_start`,
`excerpt_lines`, `note`, `order`. A file in `sources/writing/tedx/` adds a transcript excerpt
to the TEDxYouth talk. See `sources/README.md`.

## Content policy

Nothing on the site is invented. Metrics come verbatim from the CV, the technical portfolio,
or the project READMEs; the single-molecule work shows a labelled schematic, not lab data.
Phone number and date of birth are deliberately left out.

## Deploy

**GitHub Pages** — `.github/workflows/pages.yml` builds on every push to `main` with
`BASE_PATH=/<repo-name>` and publishes `out/`. In the repository settings, Pages → Source must
be "GitHub Actions".

**Vercel / Netlify / a user site** — build without `BASE_PATH` (`npm run build`) and serve `out/`.
