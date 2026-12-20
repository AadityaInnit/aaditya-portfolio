#!/usr/bin/env node
/**
 * Turn your own writing exports into drawer entries (no dependencies).
 *
 *   sources/writing/shack/*.{md,txt,html}   -> collection "shack"  (The Shack)
 *   sources/writing/tedx/*.{md,txt,html}    -> collection "tedx"   (TEDxYouth talk transcript/script)
 *   sources/writing/other/*.{md,txt,html}   -> collection "other"
 *
 * Optional front matter at the top of .md/.txt files:
 *   ---
 *   title: The title
 *   date: Mar 2026
 *   venue: The Shack
 *   kind: Essay
 *   excerpt: A hand-picked passage. (otherwise the first paragraphs are used)
 *   form: verse            (keep line breaks; excerpt = first `excerpt_lines` lines, default 12)
 *   excerpt_start: <line>  (start the excerpt at this exact line)
 *   note: shown under the title
 *   order: 3               (sort order within the collection)
 *   ---
 *
 * Output: src/content/writing.generated.json. Text is copied verbatim; nothing is rewritten.
 */
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, extname, basename } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "sources", "writing");
const OUT = join(ROOT, "src", "content", "writing.generated.json");
const EXTS = new Set([".md", ".markdown", ".txt", ".html", ".htm"]);
const COLLECTIONS = { shack: { venue: "The Shack", kind: "Essay" }, tedx: { venue: "TEDxYouth", kind: "Talk" }, other: { venue: "", kind: "Essay" } };
const MAX_CHARS = 900;

const decode = (s) =>
  s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "’").replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&hellip;/g, "…");

function htmlToText(html) {
  const title = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  const body = html
    .replace(/<(head|script|style|nav|footer|header)[\s\S]*?<\/\1>/gi, "")
    .replace(/<h1[\s\S]*?<\/h1>/i, "")
    .replace(/<\/(p|div|h[2-6]|li|blockquote)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");
  return { title: title && decode(title.replace(/<[^>]+>/g, "").trim()), text: decode(body) };
}

function parseFrontMatter(raw) {
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return { meta, body: raw.slice(m[0].length) };
}

function paragraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^#+\s*/, "").replace(/[*_`>]/g, "").replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 0);
}

/** First paragraphs up to MAX_CHARS, cut at a sentence boundary so nothing ends mid-thought. */
function excerptOf(paras) {
  const out = [];
  let n = 0;
  for (const p of paras) {
    if (n + p.length <= MAX_CHARS) { out.push(p); n += p.length; continue; }
    if (out.length === 0) {
      const cut = p.slice(0, MAX_CHARS);
      const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
      out.push(end > 200 ? cut.slice(0, end + 1) : cut.trimEnd() + "…");
    }
    break;
  }
  return out;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : EXTS.has(extname(f).toLowerCase()) ? [p] : [];
  });
}

const pieces = [];
for (const [collection, defaults] of Object.entries(COLLECTIONS)) {
  for (const file of walk(join(SRC, collection)).sort()) {
    const raw = readFileSync(file, "utf8");
    const isHtml = /\.html?$/i.test(file);
    const { meta, body } = isHtml ? { meta: {}, body: raw } : parseFrontMatter(raw);
    let title = meta.title;
    let text = body;
    if (isHtml) {
      const h = htmlToText(body);
      title = title ?? h.title;
      text = h.text;
    }
    const verse = meta.form === "verse";
    let paras = verse
      ? text.split("\n").map((l) => l.trim()).filter(Boolean)
      : paragraphs(text);
    if (!title && paras.length && paras[0].length < 120) title = paras.shift();
    title ||= basename(file, extname(file)).replace(/[-_]+/g, " ");
    if (meta.excerpt_start) {
      const i = paras.findIndex((p) => p === meta.excerpt_start);
      if (i < 0) console.warn(`excerpt_start not found in ${file}`);
      else paras = paras.slice(i);
    }
    const excerpt = meta.excerpt
      ? [meta.excerpt]
      : verse ? paras.slice(0, Number(meta.excerpt_lines) || 12) : excerptOf(paras);
    if (!excerpt.length) { console.warn(`skipped (no text): ${file}`); continue; }
    pieces.push({
      id: `${collection}-${slug(title)}`,
      title,
      kind: meta.kind || defaults.kind,
      venue: meta.venue || defaults.venue,
      ...(meta.date ? { date: meta.date } : {}),
      ...(meta.note ? { note: meta.note } : {}),
      form: verse ? "verse" : "prose",
      order: meta.order !== undefined ? Number(meta.order) : 999,
      collection,
      excerpt,
      sourceFile: file.slice(ROOT.length),
    });
  }
}

pieces.sort((a, b) => a.collection.localeCompare(b.collection) || a.order - b.order || a.title.localeCompare(b.title));
writeFileSync(OUT, JSON.stringify(pieces, null, 2) + "\n");
console.log(`ingested ${pieces.length} piece(s) -> ${OUT.slice(ROOT.length)}`);
for (const p of pieces) console.log(`  [${p.collection}] ${p.title} (${p.excerpt.join(" ").length} chars)`);
