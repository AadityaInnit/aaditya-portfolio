/**
 * Single source of truth for every fact on the site.
 *
 * Sources (each entry is tagged):
 *   [CV]   ~/Downloads/CV_Aaditya_Vichare.pdf
 *   [PF]   ~/Downloads/Aaditya_Technical_Portfolios_and_Updated_README/ (Technical_Portfolio_*.docx, README.md)
 *   [MIC]  ~/mic_hackathon_122/README.md
 *   [QKB]  ~/Downloads/qkernel-bench/README.md (+ SUBMISSION.md for track/date)
 *   [LI]   sources/Profile.pdf (LinkedIn profile export, Dec 2026)
 *   [WOW]  sites.google.com/view/wordsaofswisdomv ("The Rustic Recluse": home, the-shack, music, the-album,
 *          java-codes, the-showcase pages, read 2026-12-30)
 *
 * Deliberately omitted: phone number and date of birth (on the CV, but private), and CPI/grades
 * (the CV and the portfolio documents disagree, so neither is shown until confirmed).
 */

export const person = {
  name: "Aaditya Sameer Vichare", // [CV]
  shortName: "Aaditya Vichare",
  role: "B.Tech. in Metallurgical Engineering and Materials Science, IIT Bombay", // [CV]
  minor: "Minor in Physics, Department of Physics, IIT Bombay", // [CV]
  // [PF] profile line (General Research portfolio)
  statement:
    "An interdisciplinary undergraduate combining materials science, physics and data science, drawn to research where experimental data, physical models and computational tools work together.",
  email: "asvlh44@gmail.com", // [CV] mailto link
  linkedin: "https://www.linkedin.com/in/aadityasameervichare", // [CV] hyperlink
  github: "https://github.com/AadityaInnit",
  location: "Mumbai Metropolitan Region", // [LI]
};

export type Figure = { src: string; w: number; h: number; alt: string; caption: string };

export type Plate = {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  date: string;
  medium: string;
  provenance: string;
  summary: string;
  findings: { label: string; value: string; note?: string }[];
  honesty: string;
  figures: Figure[];
  link?: { href: string; label: string };
  schematic?: "kymograph";
};

/** Featured work, presented as catalogue plates. */
export const plates: Plate[] = [
  {
    id: "find-it-measure-it",
    numeral: "I",
    title: "Find It, Measure It",
    subtitle: "An AI microscopist for correlative SEM, BSD, EDS and AFM",
    date: "December 2026", // [MIC] saved runs dated 2026-12-17
    medium: "Python · NumPy/SciPy · Claude API (tool use)",
    provenance: "Hackathon Challenge 1.22 · Quantum Design FusionScope data", // [MIC]
    summary:
      "A deterministic correlative engine registers every open-format export into shared micrometre coordinates, reconstructs surface height from the four backscatter quadrants, separates topographic from compositional contrast and proposes regions of interest with an explicit uncertainty. A Claude agent then drives the engine through five tools in a closed loop and logs a validated, ranked plan for the next AFM, FIRE or EDS measurement, and can be steered with a plain-English request.", // [MIC]
    findings: [
      { label: "BSD height vs AFM (brass)", value: "R² 0.90", note: "RMSE 11.9 nm, about the AFM's own 10.9 nm noise floor" }, // [MIC]
      { label: "Registration gates", value: "4", note: "a match is accepted only if all pass; otherwise σ = 10 µm is kept" }, // [MIC]
      { label: "Offline tests", value: "29", note: "no API key needed" }, // [MIC]
      { label: "Cost per agent run", value: "$0.52–0.62", note: "Claude Opus 5.5, per sample" }, // [MIC]
    ],
    honesty:
      "Reported as a negative result: in a blind test the agent did not recover the operator's hidden AFM site (mean IoU 0.05 against 0.16 for a random box). It consistently chose anomalous defect clusters, while the operator had scanned a clean, representative area.", // [MIC]
    figures: [
      {
        src: "/figures/brass_5_task3_query.webp", w: 1552, h: 850,
        alt: "Two maps of a brass sample coloured by EDS phase, with numbered measurement boxes from the default and the query-steered plans.",
        caption: "Natural-language steering on brass: the default plan (left) against a plan steered by “find Cu-rich regions with notable surface relief” (right), drawn on the EDS phase map.",
      },
      {
        src: "/figures/brass_2_bsd_vs_afm_residual.webp", w: 1254, h: 798,
        alt: "Panels comparing BSD-reconstructed height with AFM height on brass, with residual and attribution maps.",
        caption: "BSD-reconstructed height against AFM, residuals, and per-pixel attribution of contrast to composition, topography or both.",
      },
      {
        src: "/figures/nb3sn_wire_4_blind_find_it.webp", w: 1540, h: 726,
        alt: "SE image and defect map of an Nb3Sn wire cross-section with candidate boxes from blind methods.",
        caption: "The blind “Find It” benchmark on Nb3Sn wire: candidate boxes against the hidden scan.",
      },
    ],
    link: { href: "https://github.com/AadityaInnit/MicroscopyHackathon_AadityaVichare", label: "Repository" },
  },
  {
    id: "qkernel-bench",
    numeral: "II",
    title: "When does a quantum kernel have a chance?",
    subtitle: "A fair, reproducible quantum-kernel benchmark, with cheap diagnostics",
    date: "October 2026", // [QKB] SUBMISSION.md deadline 25 Oct 2026
    medium: "Python · Qiskit · scikit-learn",
    provenance: "Qiskit Fall Fest hackathon, Track 2 · solo entry", // [QKB]
    summary:
      "Nested cross-validation scores the whole selection procedure, quantum feature map and bandwidth included, against tuned classical models on the same features and folds. On small real data the quantum-kernel SVM ties the classical models, and the best quantum map is a non-entangling one that a laptop simulates exactly. The contribution is the method and the diagnostics, not an advantage claim.", // [QKB]
    findings: [
      { label: "Quantum kernel, breast cancer", value: "0.961 ± 0.033", note: "nested CV; RBF SVM 0.943 ± 0.053, a tie" }, // [QKB]
      { label: "Kernel–target alignment", value: "ρ = +0.93", note: "ranks configurations on breast cancer, not on circles (+0.33)" }, // [QKB]
      { label: "Noise, relative kernel error", value: "0.07 → 0.25", note: "Z map (3 reps) vs ZZ (2 reps), fake Sherbrooke backend" }, // [QKB]
      { label: "Unit tests", value: "15", note: "including the scikit-learn estimator" }, // [QKB]
    ],
    honesty:
      "Simulator only, one seed, 160 samples, 4 qubits. A disclosed engineered task shows a large gain, but a classical model given the same circuit features matches it: the gain lives in the representation, not the quantum learner.", // [QKB]
    figures: [
      {
        src: "/figures/qkb_benchmark.webp", w: 1590, h: 791,
        alt: "Bar chart of nested cross-validation accuracy for classical models and the quantum-kernel SVM.",
        caption: "Nested-CV accuracy on breast-cancer data: the quantum-kernel SVM against tuned classical baselines.",
      },
      {
        src: "/figures/qkb_noise_degradation.webp", w: 1781, h: 700,
        alt: "Plots of kernel error against shot count for three quantum feature maps.",
        caption: "Kernel degradation with shots and device noise: entangling maps are more fragile.",
      },
      {
        src: "/figures/qkb_engineered_primary_comparison.webp", w: 1800, h: 816,
        alt: "Comparison of accuracy on an engineered task for quantum and classical models.",
        caption: "The engineered task, with the same-feature classical control that exposes where the gain comes from.",
      },
    ],
    link: { href: "https://github.com/AadityaInnit/QiskitFallFestWarsawSubmission", label: "Repository" },
  },
  {
    id: "spectral-kymographs",
    numeral: "III",
    title: "Single-molecule spectral kymographs",
    subtitle: "Automated emitter detection and spectral tracking in microscopy image stacks",
    date: "February – May 2026", // [CV]
    medium: "MATLAB · image processing",
    provenance: "Single-molecule spectroscopy, Prof. Arindam Chowdhury, IIT Bombay", // [CV]
    summary:
      "A pipeline for time-resolved TIFF stacks recorded through a transmission grating. It finds emitters in the zeroth-order image from a maximum-intensity projection, a robust threshold and a local Gaussian shape test, then extracts each emitter's first-order spectrum as a kymograph with percentile background correction, and tracks a fixed three-Gaussian decomposition of the zero-phonon line and sidebands over time.", // [PF] README
    findings: [
      { label: "Input", value: "TIFF stacks", note: "zeroth- and first-order regions side by side" }, // [PF]
      { label: "Per emitter", value: "kymograph · spectrum · PL trace", note: "plus a wavelength-stability label" }, // [PF]
    ],
    honesty:
      "No lab data is shown here. The wavelength calibration and decomposition offsets are dataset-specific assumptions, and the static/diffusing label is a heuristic, not a validated classification.", // [PF] README limitations
    figures: [],
    schematic: "kymograph",
    link: { href: "https://github.com/AadityaInnit/SMSLabImageAnalysis", label: "Repository" },
  },
];

export type CatalogueEntry = { no: string; title: string; context: string; date: string; medium: string; note: string; href?: string };

/** Further works, presented as a catalogue index. */
export const catalogue: CatalogueEntry[] = [
  {
    no: "IV", title: "Noise-aware Grover search", context: "Summer of Science", date: "May – Jul 2026", medium: "Qiskit",
    note: "Bell-state entanglement, phase kickback in Deutsch's algorithm, and a Grover capstone measuring how success probability degrades under depolarising and readout noise; QFT and QPE.", // [CV] [PF]
  },
  {
    no: "V", title: "Vehicle dynamics, IITB Racing", context: "Junior Design Engineer", date: "Dec 2025 – present", medium: "MATLAB · Simulink · Simscape Multibody",
    note: "Lap-time simulation and optimisation; skidpad, slalom and lap-time models with the Vehicle Dynamics Blockset; SolidWorks suspension CAD and ANSYS FEA.", // [CV]
    href: "https://github.com/AadityaInnit/VD_Racing_Team_IITB_MATLAB_FullTrack",
  },
  {
    no: "VI", title: "Diabetic foot-pressure alerting prototype", context: "Sensors & Measurements Lab", date: "Aug – Oct 2026", medium: "ESP32 · FSR402 · Blynk",
    note: "A pressure-sensing insole with software averaging and calibration, LED alerts and IoT notifications. A prototype, not a clinically validated device.", // [CV] [PF]
  },
  {
    no: "VII", title: "Stock-market prediction with LSTM and RL", context: "Seasons of Code", date: "May – Jul 2026", medium: "Python · TensorFlow",
    note: "LSTM forecasting and reinforcement-learning approaches for price trajectories; no performance claim without a reproducible benchmark.", // [CV] [PF]
    href: "https://github.com/AadityaInnit/SoC_Stock_Market_Prediction",
  },
  {
    no: "VIII", title: "Multi-armed bandits", context: "WiDS 2025, WnCC IIT Bombay", date: "Dec 2025", medium: "Python · Matplotlib",
    note: "A reinforcement-learning testbed comparing epsilon-greedy and UCB action selection on the exploration–exploitation trade-off.", // [CV]
    href: "https://github.com/AadityaInnit/WIDS-2025-Intro-to-Reinforcement-Learning",
  },
  {
    no: "IX", title: "Many-body computational physics", context: "MnP Club, IIT Bombay", date: "Dec 2025", medium: "Python",
    note: "Percolation on Bethe lattices and the Ising model, as an entry to collective behaviour and phase transitions.", // [CV] [PF]
  },
  {
    no: "X", title: "Airframe and recovery subsystem training", context: "IIT Bombay Rocket Team", date: "Oct – Dec 2025", medium: "SolidWorks · Fusion 360",
    note: "Introductory aerospace structures and materials work, with CAD practice for structural components.", // [PF]
  },
  {
    no: "XI", title: "Obstacle-clearing remote-controlled bot", context: "XLR8, ERC IIT Bombay", date: "Aug – Sep 2025", medium: "ESP32 · motor driver",
    note: "Built in a team of four within a week; the chassis moved from acrylic to aluminium for rigidity.", // [CV]
  },
];

export const education = [
  { degree: "B.Tech., Metallurgical Engineering and Materials Science", school: "IIT Bombay", year: "2029", extra: "Minor in Physics" }, // [CV]
  { degree: "B.S. (online), Data Science & AI", school: "IIT Guwahati", year: "2029" }, // [CV] [PF]
];

export type Role = { role: string; org: string; date: string; place?: string; points: string[]; href?: string };

/** Every role on the LinkedIn export [LI], newest first, plus the CV research role [CV]. */
export const experience: Role[] = [
  {
    role: "WiDS Mentor, Quantum Machine Learning", org: "Analytics Club, IIT Bombay", date: "Dec 2026 – present",
    points: [
      "Mentoring a group of 10 students on a Quantum Machine Learning project in Winter in Data Science",
      "From the fundamentals of quantum computing, circuits and classical ML to quantum kernels inside classical models",
    ],
  }, // [LI]
  {
    role: "Academic Secretary", org: "Metals and Materials Association, IIT Bombay", date: "Nov 2026 – present",
    points: [
      "Coordinates academic activities and supports MEMS undergraduates with academic and registration processes",
      "Helps plan departmental events and runs the election of Class Representatives",
    ],
  }, // [LI]
  {
    role: "Junior Design Engineer, Vehicle Dynamics", org: "IIT Bombay Racing", date: "Aug 2026 – present",
    points: [
      "Lap-time simulation and parameter studies in MATLAB and Simulink",
      "Vehicle Dynamics Blockset workflows for skidpad, slalom and lap-time simulation",
      "Mechanical-system modelling in Simscape Multibody",
    ],
    href: "https://github.com/AadityaInnit/VD_Racing_Team_IITB_Simulink",
  }, // [LI]
  {
    role: "Coordinator, The Nexus", org: "Techfest, IIT Bombay", date: "May 2026 – present",
    points: [
      "Editorial content for The Nexus, Techfest's official newsletter channel on LinkedIn",
      "Feature pieces on humanoid robotics and India's drone industry, and on AI meets quantum computing",
    ],
  }, // [LI]
  {
    role: "Single-molecule spectroscopy automation", org: "Prof. Arindam Chowdhury, IIT Bombay", date: "Feb – May 2026",
    points: ["MATLAB automation of particle emission-spectrum analysis from image stacks", "Image-processing and data-extraction pipeline for multi-frame microscopy datasets"],
  }, // [CV]
  {
    role: "Organizer, Literarium", org: "Literati, IIT Bombay", date: "Feb – Mar 2026",
    points: ["Core organising team for Literarium, a flagship Literati event", "Ran the Western-themed “Guns N’ Proses” stall: literature trivia and target shootouts"],
  }, // [LI]
  {
    role: "Trainee, Mechanical Subsystem", org: "IIT Bombay Racing", date: "Dec 2025 – Aug 2026",
    points: ["SolidWorks for suspension CAD", "ANSYS Mechanical and FEM/FEA workflows for structural studies", "Showcased the 2025 D1 car at the Navi Mumbai F4 race and TechConnect, IIT Bombay"],
  }, // [LI] [CV]
  {
    role: "Panelist", org: "Insight, IIT Bombay", date: "Oct 2025 – Jan 2026",
    points: ["Wrote “Measuring the Pathways in IITB: A satirical take on roads across institute”"],
    href: "https://insightiitb.org/measuring-the-pathways-in-iitb-a-satirical-take/",
  }, // [LI]
  {
    role: "Engineering Trainee, Airframe & Recovery", org: "IITB Rocket Team", date: "Oct – Dec 2025",
    points: ["DelftX Introduction to Aerospace Structures and Materials", "CAD for structural components in SolidWorks and Fusion 360"],
  }, // [LI]
  {
    role: "Organizer, Lectures", org: "Techfest, IIT Bombay", date: "Sep 2025 – May 2026",
    points: [
      "Scripted and hosted a Techfest lecture by ISRO Chairman Dr. V. Narayanan",
      "Space Symposium with Gaganyaan astronauts Grp. Capts. Shubhanshu Shukla, Prasanth Nair and Angad Prasad, for 1,000+ people",
    ],
  }, // [LI]
  {
    role: "Assistant Head Boy", org: "St. John's Universal School", date: "Sep 2022 – Apr 2023",
    points: ["Hosted and organised the school's cultural and annual events for 2022–23", "Proposed and drafted a school constitution"],
  }, // [LI]
  { role: "Head Boy (primary)", org: "St. John's Universal School", date: "Sep 2017 – Mar 2018", points: ["Primary student representative"] }, // [LI]
];

/** LinkedIn "About", verbatim apart from paragraph breaks. [LI] */
export const about = [
  "I’m an undergraduate at IIT Bombay pursuing a B.Tech. in Metallurgical Engineering and Materials Science, alongside a B.S. in Data Science and AI from IIT Guwahati and a Minor in Physics.",
  "My research interests lie at the intersection of quantum materials, condensed matter physics, and computational materials science. I’m particularly interested in understanding how electronic structure, quantum phenomena, and material properties connect, and how computational modelling can help investigate these relationships.",
  "Alongside this, I work on Formula Student vehicle-dynamics simulations with IIT Bombay Racing and explore quantum computing, scientific computing, and machine learning through independent projects.",
  "I enjoy working across disciplines, building models from first principles, and using code to investigate complex physical systems.",
];

export const headline = "IITB MEMS ’29 · IITG DSAI · IITB Racing · INAO & JS-OCSC qualifier · #75 globally, PennyLane QHack ’26"; // [LI]

export const certifications = [
  "IBM PLUS Qiskit Fall Fest 2026, Certificate of Participation",
  "Microsoft Azure AI Essentials, Professional Certificate (Microsoft & LinkedIn)",
  "AI Fluency for students, Certificate of completion",
  "Public Speaking Skills, Professional Certificate, Toastmasters International",
  "MSCE Scholarship, Maharashtra Rank 6",
]; // [LI]

export const languages = [
  { name: "English", level: "Full professional" },
  { name: "Hindi", level: "Native" },
  { name: "Marathi", level: "Native" },
  { name: "French", level: "Elementary" },
  { name: "German", level: "Elementary" },
  { name: "Spanish", level: "Elementary" },
]; // [LI]

/** Off the clock: facts from the home page of The Rustic Recluse [WOW]. */
export const offHours = [
  "Go-kart racer and a “moderately decent” laser-tag player",
  "Played the piano for the school band, twice",
  "Played the lead, Emperor Ashoka, at the school annual day; monologues and elocution",
  "Can get from Hermann Göring to the Airbus A380 in a single sitting: WWII aviation, space and motorsport",
  "Top Gear, The Grand Tour, James May documentaries and Harry Potter marathons",
  "Spanish and German on Duolingo, with French added",
  "Photography, and electronic music under the alias RageCon",
];

export const music = {
  alias: "RageCon",
  spotify: "https://open.spotify.com/artist/6uPAfgWWfVMjITMPjuhUEn",
  apple: "https://music.apple.com/profile/AadityaVichare",
  influences: ["Daft Punk: Discovery", "Random Access Memories", "TRON: Legacy (Complete Edition)"],
  tracks: [
    "Apollo's Odyssey", "Blimey (1)", "The after hours by Rubble Town", "Get your tacos!", "Reconstructing Chinese Rhythms",
    "Spatial Interlude", "Nine mines", "Dummkopf", "8-Bit's Dreams", "Smarter Punk", "Bliss", "Misfits", "Slyly Riding", "Slip's Up",
  ],
}; // [WOW] music page

export const javaPrograms = [
  "π from the Basel problem", "e from (1 + 1/n)ⁿ", "The Monty Hall problem", "Logarithms in any base", "eˣ by series expansion",
  "e^(ix) by Euler's formula", "De Moivre's formula", "Buffon's needle", "A Java Sorting Hat", "A Java Fruit Akinator",
  "Java Sine Wave", "Zodiac signs", "Blood-bank compatibility", "Tic-tac-toe", "Gravity simulation", "Your age in days",
  "Fun with sines", "Hand cricket",
]; // [WOW] java-codes page (titles only)

export const siteLinks = {
  recluse: "https://sites.google.com/view/wordsaofswisdomv",
  java: "https://sites.google.com/view/wordsaofswisdomv/java-codes",
  music: "https://sites.google.com/view/wordsaofswisdomv/music",
  showcase: "https://sites.google.com/view/wordsaofswisdomv/the-showcase",
};



/** Honours, as on the CV. `figure` is the engraved numeral; `text` the inscription. */
export const honours = [
  { figure: "75th", text: "globally, PennyLane QHack 2026 quantum computing hackathon" },
  { figure: "122", text: "All India Rank, IISER Aptitude Test 2025 (198/240)" },
  { figure: "3383", text: "All India Rank, JEE Advanced 2025" },
  { figure: "99.83", text: "percentile, JEE Main 2025" },
  { figure: "717th", text: "globally in algorithmic trading, IMC Prosperity, solo among 18,800+ teams" },
  { figure: "AA", text: "grades in 9 courses, including Materials Thermodynamics and Data Science & AI" },
  { figure: "1%", text: "State Topper (top 1%), National Standard Examination in Physics 2024" }, // [LI]
  { figure: "6", text: "Maharashtra rank, MSCE Scholarship" }, // [LI]
] as const; // [CV] unless tagged

export const distinctions = [
  "Winner, Metamorph creative research ideation competition, EnPOWER IIT Bombay",
  "Winner, ‘Don Quizote’ quiz, Literati IIT Bombay (Dec 2025 and May 2026)",
  "Qualified, Regional Mathematics Olympiad 2023",
  "Qualified, International Junior Science Olympiad OCSC at HBCSE (2021–22)",
  "Qualified, Indian National Astronomy Olympiad at HBCSE (2024–25)",
  "3rd place, MAA American Mathematics Competition (2021)",
  "High Distinction, International Chemistry Quiz, Royal Australian Chemical Institute",
  "Silver and Gold medals, Dr. Homi Bhabha Balvaidnyanik competition",
  "Speaker, TEDxYouth @ St. John's Universal School", // [LI]
  "2nd Prize, iStories inter-school competition, for “The Gleam of the Moonlight”", // [WOW]
  "Taekwondo, 5th Kup", // [LI]
]; // [CV] unless tagged

export const service = [
  { role: "Coordinator, Techfest", date: "Dec 2025 – 2026", text: "Content for The Nexus, Techfest's newsletter channel on LinkedIn." },
  { role: "Lectures Organiser & Host, Techfest", date: "2025", text: "Scripted and hosted a lecture by ISRO Chairman V. Narayanan; managed a 1000+ audience for a Space Symposium with three Gaganyaan astronauts." },
  { role: "Citizen Science Volunteer, NASA", date: "Nov 2025 – present", text: "Cloudspotting on Mars, and identifying galaxies and black holes against image noise." },
  { role: "Distributed computing, Folding@Home", date: "Nov 2025 – present", text: "Member of Team Pewds, a top-100 contributor team." },
]; // [CV]

export const instruments = {
  Languages: ["Python", "C", "C++", "Java", "R", "LaTeX", "Qiskit"],
  "Science & data": ["NumPy", "SciPy", "Pandas", "Matplotlib", "AstroPy", "scikit-learn", "TensorFlow"],
  Engineering: ["MATLAB", "Simulink", "ANSYS Mechanical", "SolidWorks", "Fusion 360", "Arduino IDE"],
  Imaging: ["ImageJ", "Siril", "GIMP"],
}; // [CV]
