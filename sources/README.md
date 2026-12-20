# sources/

Raw material for the site. Facts on the site come only from these files and the paths listed in
`src/content/profile.ts`.

- `writing/shack/`  — exports of "The Shack" (`.md`, `.txt` or `.html`, one piece per file)
- `writing/tedx/`   — the TEDxYouth talk transcript or script
- `writing/other/`  — any other piece you want in the Writing drawer
- `linkedin/`       — your LinkedIn profile PDF (read manually; facts go into `src/content/profile.ts`)

After adding files, run `npm run ingest` and rebuild. Excerpts are copied verbatim: the first
paragraphs (up to ~900 characters), or an `excerpt:` you choose in the file's front matter.
