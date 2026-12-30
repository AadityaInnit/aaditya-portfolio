# Aaditya Sameer Vichare — portfolio

A static portfolio built with Next.js 16, React 19, TypeScript and Tailwind 4. Projects live in
skeuomorphic macOS folders on an infinite diagonal row: drag or flick it and it coasts with inertia,
open a folder to fan out what is inside, and click a sheet to morph it into that project's page
(React `<ViewTransition>` shared elements). Near-black canvas, ember accent, sea-glass figures,
following a 60-30-10 split; light and dark themes; a writing codex.

Five hero concepts are live for comparison. Pick one with `?hero=1…5` or the pill at the bottom
of the first screen:

1. **Folder stream**: the folder row drifting behind the headline.
2. **Anneal**: a Metropolis Ising lattice cools into the name. The cursor heats it; a click quenches it.
3. **Aurora**: blurred light sources lean towards the pointer; letter weights swell under the cursor.
4. **Band structure**: SSH-chain dispersion and DOS. Pointer sets k and the Fermi level; a click swaps hoppings.
5. **Search**: Grover's algorithm on 32 states with exact amplitudes. Click a bar to mark it.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to out/ (runs the writing ingest first)
```

## What is where

| Path | Contents |
| --- | --- |
| `src/content/profile.ts` | Every biographical fact, each tagged with its source (`[CV]`, `[PF]` technical portfolio, `[MIC]` hackathon README, `[QKB]` qkernel-bench README, `[LI]` LinkedIn export, `[WOW]` The Rustic Recluse site). |
| `src/content/projects.ts` | The "CMS": one entry per folder and per `/work/[slug]` page (label, index, tone, sheets hidden inside, links). |
| `src/components/folders/` | `MacFolder` (hover, opening, label, index, image) and `FolderRow` (items, layout, size, height, gap, center, movement, click, angle). |
| `src/components/heroes/` | The five hero concepts and `HeroSwitcher`. |
| `src/app/work/[slug]/` | Statically generated project pages; photos carry the same view-transition names as in the folder. |
| `src/content/writing.ts` | Writing index: CV-listed pieces plus whatever `scripts/ingest-writing.mjs` finds in `sources/writing/`. |
| `public/figures/` | Figures taken from the project repositories, converted to WebP. |
| `src/components/playgrounds/` | Interactive, labelled illustrations on project pages (Ising, Grover under noise, bandits, skidpad, insole, kymograph reading, Buffon's needle, Monty Hall, RageCon cassette). |
| `src/components/fx/` | Shared motion: decoding headings, pointer tilt, count-up figures, zoom lightbox. |

## Adding writing

Drop `.md`, `.txt` or `.html` files into `sources/writing/{shack,tedx,other}/` and rebuild.
Optional front matter: `title`, `date`, `venue`, `kind`, `form: verse`, `excerpt_start`,
`excerpt_lines`, `note`, `order`. A file in `sources/writing/tedx/` adds a transcript excerpt
to the TEDxYouth talk. See `sources/README.md`.

## Content policy

Nothing on the site is invented. Metrics come verbatim from the CV, the technical portfolio,
or the project READMEs; the single-molecule work shows a labelled schematic, not lab data. The
physics heroes are illustrative simulations and are labelled as such.
Phone number and date of birth are deliberately left out.

## Deploy

**GitHub Pages** — `.github/workflows/pages.yml` builds on every push to `main` with
`BASE_PATH=/<repo-name>` and publishes `out/`. In the repository settings, Pages → Source must
be "GitHub Actions".

**Vercel / Netlify / a user site** — build without `BASE_PATH` (`npm run build`) and serve `out/`.
