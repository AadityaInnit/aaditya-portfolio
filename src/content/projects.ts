/**
 * The "CMS": one item per folder, and one page per item at /work/[slug].
 *
 * Every field is drawn from src/content/profile.ts (and its tagged sources); nothing here adds facts.
 * Folder colour follows a 60-30-10 split: the canvas is 60 %, the graphite/slate folders are 30 %, and
 * the accent tab marks only the three featured projects (10 %).
 */
import { catalogue, music, plates, javaPrograms, siteLinks, type Figure } from "./profile";

export type Sheet = { kind: "photo"; src: string; w: number; h: number; alt: string; caption?: string } | { kind: "note"; title: string; lines: string[] };

export type Project = {
  slug: string;
  index: number;
  label: string; // short folder label
  title: string;
  subtitle: string;
  date: string;
  category: "Research" | "Engineering" | "Computing" | "Outreach" | "Writing" | "Music";
  featured?: boolean;
  medium: string;
  context: string;
  summary: string;
  points?: string[];
  findings?: { label: string; value: string; note?: string }[];
  honesty?: string;
  sheets: Sheet[]; // what is hidden inside the folder (progressive disclosure)
  schematic?: "kymograph";
  /** An interactive, clearly labelled illustration shown on the project page. */
  playground?: "kymo" | "skidpad" | "grover-noise" | "insole" | "ising" | "bandits" | "cassette" | "java";
  links?: { href: string; label: string }[];
  tone: "slate" | "graphite" | "teal" | "sand"; // the 30 % folder family
};

const fig = (f: Figure): Sheet => ({ kind: "photo", src: f.src, w: f.w, h: f.h, alt: f.alt, caption: f.caption });
const note = (title: string, lines: string[]): Sheet => ({ kind: "note", title, lines });

const [mic, qkb, kymo] = plates;
const cat = Object.fromEntries(catalogue.map((c) => [c.no, c]));

export const projects: Project[] = [
  {
    slug: mic.id, index: 1, label: "Find It, Measure It", title: mic.title, subtitle: mic.subtitle, date: mic.date,
    category: "Research", featured: true, medium: mic.medium, context: mic.provenance, summary: mic.summary,
    findings: mic.findings, honesty: mic.honesty, sheets: [{ kind: "photo", src: "/figures/brass_1_registered_panel.webp", w: 1800, h: 1233, alt: "Registered SE, BSD, EDS and AFM channels of the same brass region.", caption: "Every channel registered into shared micrometre coordinates." }, ...mic.figures.map(fig)], links: mic.link ? [mic.link] : [], tone: "slate",
  },
  {
    slug: qkb.id, index: 2, label: "Quantum kernels", title: qkb.title, subtitle: qkb.subtitle, date: qkb.date,
    category: "Research", featured: true, medium: qkb.medium, context: qkb.provenance, summary: qkb.summary,
    findings: qkb.findings, honesty: qkb.honesty,
    sheets: [...qkb.figures.map(fig), { kind: "photo", src: "/figures/qkb_diagnostics.webp", w: 1781, h: 678, alt: "Diagnostic plots for the quantum-kernel benchmark." }],
    links: qkb.link ? [qkb.link] : [], tone: "graphite",
  },
  {
    playground: "kymo", slug: kymo.id, index: 3, label: "Spectral kymographs", title: kymo.title, subtitle: kymo.subtitle, date: kymo.date,
    category: "Research", featured: true, medium: kymo.medium, context: kymo.provenance, summary: kymo.summary,
    findings: kymo.findings, honesty: kymo.honesty, schematic: "kymograph",
    sheets: [
      note("Pipeline", ["max-intensity projection", "robust threshold", "local Gaussian shape test", "first-order spectrum → kymograph"]),
      note("Per emitter", ["kymograph", "spectrum", "PL trace", "wavelength-stability label"]),
    ],
    links: kymo.link ? [kymo.link] : [], tone: "teal",
  },
  {
    playground: "skidpad", slug: "iitb-racing", index: 4, label: "IITB Racing", title: "Vehicle dynamics, IIT Bombay Racing",
    subtitle: "Lap-time simulation for a Formula Student car", date: "Dec 2025 – present", category: "Engineering",
    medium: cat.V.medium, context: "Trainee, Mechanical (Dec 2025 – Aug 2026) → Junior Design Engineer, Vehicle Dynamics (Aug 2026 – present)",
    summary: "Vehicle-dynamics modelling and simulation for a Formula Student racing car, with a focus on understanding vehicle response and exploring simulation parameters. " + cat.V.note,
    points: [
      "Lap-time simulation and parameter studies in MATLAB and Simulink",
      "Vehicle Dynamics Blockset workflows for skidpad, slalom and lap-time simulation, and the resulting vehicle signals",
      "Mechanical-system modelling in Simscape Multibody",
      "As a trainee: SolidWorks suspension CAD, ANSYS Mechanical FEM/FEA",
      "Showcased the 2025 D1 car at the Navi Mumbai F4 race and TechConnect, IIT Bombay",
    ],
    sheets: [note("Simulations", ["skidpad", "slalom", "full-track lap time"]), note("Tools", ["MATLAB · Simulink", "Simscape Multibody", "SolidWorks · ANSYS"])],
    links: [
      { href: "https://github.com/AadityaInnit/VD_Racing_Team_IITB_Simulink", label: "Simulink models" },
      { href: "https://github.com/AadityaInnit/VD_Racing_Team_IITB_MATLAB", label: "MATLAB scripts" },
      ...(cat.V.href ? [{ href: cat.V.href, label: "Full-track model" }] : []),
    ],
    tone: "graphite",
  },
  {
    slug: "wids-qml", index: 5, label: "WiDS · QML", title: "Mentoring Quantum Machine Learning",
    subtitle: "Winter in Data Science, Analytics Club IIT Bombay", date: "Dec 2026 – present", category: "Computing",
    medium: "Qiskit · scikit-learn", context: "WiDS Mentor, Analytics Club, IIT Bombay",
    summary: "Mentoring a group of 10 students through a project on Quantum Machine Learning for the classical/quantum-data and classical-kernel-solver regime: from the fundamentals of quantum computing and circuits, through classical machine learning, to incorporating quantum kernels into classical models.",
    sheets: [note("Syllabus", ["qubits & circuits", "classical ML", "quantum kernels", "kernels inside classical models"])],
    links: [{ href: "https://github.com/AadityaInnit/QiskitFallFestWarsawSubmission", label: "Related: qkernel-bench" }],
    tone: "teal",
  },
  {
    playground: "grover-noise", slug: "grover-noise", index: 6, label: "Noisy Grover", title: cat.IV.title, subtitle: cat.IV.context, date: cat.IV.date,
    category: "Computing", medium: cat.IV.medium, context: cat.IV.context, summary: cat.IV.note,
    sheets: [note("Circuits", ["Bell states", "phase kickback (Deutsch)", "Grover + noise", "QFT · QPE"])], tone: "slate",
  },
  {
    playground: "insole", slug: "foot-pressure", index: 7, label: "Foot-pressure insole", title: cat.VI.title, subtitle: cat.VI.context, date: cat.VI.date,
    category: "Engineering", medium: cat.VI.medium, context: cat.VI.context, summary: cat.VI.note,
    sheets: [note("Hardware", ["ESP32", "FSR402 sensors", "LED alerts", "Blynk notifications"])], tone: "sand",
  },
  {
    playground: "ising", slug: "many-body", index: 8, label: "Ising & percolation", title: cat.IX.title, subtitle: cat.IX.context, date: cat.IX.date,
    category: "Computing", medium: cat.IX.medium, context: cat.IX.context, summary: cat.IX.note,
    sheets: [note("Models", ["Ising model", "Bethe-lattice percolation", "phase transitions"])], tone: "graphite",
  },
  {
    slug: "stock-lstm", index: 9, label: "LSTM & RL markets", title: cat.VII.title, subtitle: cat.VII.context, date: cat.VII.date,
    category: "Computing", medium: cat.VII.medium, context: cat.VII.context, summary: cat.VII.note,
    sheets: [note("Approaches", ["LSTM forecasting", "reinforcement learning", "no unbenchmarked claims"])],
    links: cat.VII.href ? [{ href: cat.VII.href, label: "Repository" }] : [], tone: "slate",
  },
  {
    playground: "bandits", slug: "bandits", index: 10, label: "Multi-armed bandits", title: cat.VIII.title, subtitle: cat.VIII.context, date: cat.VIII.date,
    category: "Computing", medium: cat.VIII.medium, context: cat.VIII.context, summary: cat.VIII.note,
    sheets: [note("Policies", ["ε-greedy", "UCB", "exploration vs exploitation"])],
    links: cat.VIII.href ? [{ href: cat.VIII.href, label: "Repository" }] : [], tone: "teal",
  },
  {
    slug: "techfest", index: 11, label: "Techfest", title: "Techfest, IIT Bombay",
    subtitle: "Lectures, a space symposium, and The Nexus", date: "Sep 2025 – present", category: "Outreach",
    medium: "Scripting · hosting · editorial", context: "Organizer (Sep 2025 – May 2026) → Coordinator (May 2026 – present)",
    summary: "Drafted the script for and hosted a Techfest lecture by ISRO Chairman Dr. V. Narayanan, and helped run the Space Symposium with three Gaganyaan astronauts for an audience of more than a thousand. Now writes for The Nexus, Techfest's newsletter channel on LinkedIn, translating technical topics for a broad audience.",
    points: [
      "Space Symposium with Grp. Capts. Shubhanshu Shukla, Prasanth Nair and Angad Prasad",
      "“Humanoids Are Here: The Next Great Leap in Robotics”",
      "“Wings Over Industry: India’s Drone Revolution in Real-Time”",
      "Writing on artificial intelligence meeting quantum computing",
    ],
    sheets: [{
      kind: "photo", src: "/photos/isro-lecture.webp", w: 1301, h: 1600,
      alt: "Aaditya at a podium bearing the IIT Bombay emblem, hosting a lecture.",
      caption: "Hosting a lecture by the Chairman of ISRO, Dr. V. Narayanan, in the presence of three of India’s Gaganyatris.",
    }],
    tone: "sand",
  },
  {
    slug: "the-shack", index: 12, label: "The Shack", title: "The Shack",
    subtitle: "Poems, stories and essays", date: "School years – present", category: "Writing",
    medium: "English · French · Hindi", context: "The Rustic Recluse, personal site",
    summary: "Fifteen pieces of verse and prose: an ode to France in French, a Hindi story of a Rhineland principality, wartime and mythological verse, and the story that won 2nd prize in the iStories inter-school competition. Plus a TEDxYouth talk, a lecture on the basics of quantum theory, an Insight satire, and features for Techfest's The Nexus.",
    points: ["“Parthenocarpy”, also in Echoes, IIT Bombay's literary magazine", "TEDxYouth talk: “The Physical Manifestations of Quantum Mechanics”", "Lecture on the basics of quantum theory and its applications"],
    sheets: [
      note("Verse", ["Ode à France", "Parthenocarpy", "The Cost of Recognition", "A Verdant World’s Tale"]),
      note("Prose", ["The Gleam of the Moonlight", "Lost and Found", "A Gateway to Intangible Reality", "…नवसृजन की ओर"]),
    ],
    links: [
      { href: "https://sites.google.com/view/wordsaofswisdomv/the-shack", label: "The Shack" },
      { href: "https://insightiitb.org/measuring-the-pathways-in-iitb-a-satirical-take/", label: "Insight article" },
      { href: siteLinks.showcase, label: "The Showcase" },
    ],
    tone: "sand",
  },
  {
    playground: "cassette", slug: "ragecon", index: 13, label: "RageCon", title: "RageCon",
    subtitle: `${music.tracks.length} electronic tracks`, date: "Ongoing", category: "Music",
    medium: "Electronic production", context: "Music, released under the alias RageCon",
    summary: `Electronic tracks made under the alias RageCon, with Daft Punk as the north star (${music.influences.join(", ")}).`,
    points: music.tracks,
    sheets: [note("Side A", music.tracks.slice(0, 7)), note("Side B", music.tracks.slice(7)), { kind: "photo", src: "/photos/memory-tapes.webp", w: 1600, h: 1066, alt: "A cassette tape labelled MK-60-6." }],
    links: [{ href: music.spotify, label: "Spotify" }, { href: music.apple, label: "Apple Music" }],
    tone: "graphite",
  },
  {
    playground: "java", slug: "java-codes", index: 14, label: "Java Codes", title: "Java Codes",
    subtitle: "Mathematics, games and simulations, written at school", date: "School years", category: "Computing",
    medium: "Java (“although I could do Python too”)", context: "Java Codes, personal site",
    summary: "Small programs that approximate π and e, simulate Buffon's needle and the Monty Hall problem, animate sine waves, and play tic-tac-toe and hand cricket.",
    points: javaPrograms,
    sheets: [note("Mathematics", javaPrograms.slice(0, 8)), note("Games & toys", javaPrograms.slice(8))],
    links: [{ href: siteLinks.java, label: "Source on the site" }],
    tone: "teal",
  },
  {
    slug: "rocket-xlr8", index: 15, label: "Rockets & robots", title: "Rocket airframes and an obstacle-clearing bot",
    subtitle: `${cat.X.context} · ${cat.XI.context}`, date: "Aug – Dec 2025", category: "Engineering",
    medium: `${cat.X.medium} · ${cat.XI.medium}`, context: "First-year engineering teams",
    summary: `${cat.X.note} Separately, at XLR8: ${cat.XI.note.charAt(0).toLowerCase()}${cat.XI.note.slice(1)}`,
    points: ["DelftX Introduction to Aerospace Structures and Materials", "How material selection, geometry and fabrication constraints shape a subsystem"],
    sheets: [note("Airframe", ["SolidWorks", "Fusion 360", "materials selection"]), note("XLR8 bot", ["ESP32", "motor driver", "acrylic → aluminium"])],
    tone: "graphite",
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

/** Shared-element name for a sheet. The folder and the project page use the same names, so a photo morphs into place. */
export const sheetName = (slug: string, i: number) => `sheet-${slug}-${i}`;
