/**
 * Writing & essays shown in the drawer.
 *
 * `cvPieces` are listed on the CV ([CV]): titles and venues only, no excerpts.
 * Excerpts come exclusively from your own text, ingested verbatim by `npm run ingest` from:
 *   sources/writing/shack/   -> "The Shack" (sites.google.com/view/wordsaofswisdomv/the-shack)
 *   sources/writing/tedx/    -> attached to the TEDxYouth talk (transcript or script)
 *   sources/writing/other/   -> any other piece
 * Nothing in this file paraphrases or invents text.
 */
import generated from "./writing.generated.json";

export const SHACK_URL = "https://sites.google.com/view/wordsaofswisdomv/the-shack";

export type Piece = {
  id: string;
  title: string;
  kind: string;
  venue: string;
  date?: string;
  note?: string;
  form?: "verse" | "prose";
  order?: number;
  collection?: "shack" | "tedx" | "other";
  excerpt?: string[];
  alsoIn?: string;
  sourceFile?: string;
};

const cvPieces: Piece[] = [
  { id: "tedx", title: "The Physical Manifestations of Quantum Mechanics", kind: "Talk", venue: "TEDxYouth", collection: "tedx" },
  { id: "parthenocarpy", title: "Parthenocarpy", kind: "Poem", venue: "Echoes, IIT Bombay's literary magazine" },
  { id: "pathways", title: "Measuring the Pathways in IITB: A satirical take on roads across institute", kind: "Article", venue: "Insight, Annual Freshie Feature", date: "Jan 2026" },
  { id: "humanoids", title: "Humanoids Are Here: The Next Great Leap in Robotics", kind: "Newsletter", venue: "The Nexus, Techfest IIT Bombay" },
  { id: "drones", title: "Wings Over Industry: India's Drone Revolution in Real-Time", kind: "Newsletter", venue: "The Nexus, Techfest IIT Bombay" },
  { id: "ai-quantum", title: "AI in Quantum Computing", kind: "Post", venue: "The Nexus, Techfest IIT Bombay" },
];

const ingested = generated as Piece[];
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The Shack's own foreword, shown as the preface of the collection. */
export const shackForeword: Piece | undefined = ingested.find((p) => p.collection === "shack" && p.kind === "Foreword");

/** A CV piece whose title matches a Shack piece is shown once, in The Shack, noting where else it appeared. */
const shackRaw = ingested.filter((p) => p.collection === "shack" && p.kind !== "Foreword");
export const shack: Piece[] = shackRaw.map((p) => {
  const cv = cvPieces.find((c) => norm(c.title) === norm(p.title));
  return cv ? { ...p, alsoIn: cv.venue } : p;
});

const tedxExcerpt = ingested.find((p) => p.collection === "tedx")?.excerpt;
export const talk: Piece = { ...cvPieces[0], excerpt: tedxExcerpt };

export const otherWriting: Piece[] = [
  ...cvPieces.slice(1).filter((c) => !shack.some((s) => norm(s.title) === norm(c.title))),
  ...ingested.filter((p) => p.collection === "other"),
];

export const allPieces: Piece[] = [talk, ...shack, ...otherWriting];
