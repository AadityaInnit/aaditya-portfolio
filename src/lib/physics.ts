/**
 * Tight-binding models for the band-structure explorer. Lattice constant a = 1 (SSH, square);
 * carbon–carbon distance = 1 for the honeycomb lattice. Energies are in units of the hopping.
 */
export type Vec2 = readonly [number, number];

const TAU = 2 * Math.PI;
const SQRT3 = Math.sqrt(3);

/* ------------------------------------------------------------------ SSH chain */

/** Bloch vector d(k) = (v + w cos k, w sin k): H(k) = d·σ, so E±(k) = ±|d(k)|. */
export function sshD(v: number, w: number, k: number): Vec2 {
  return [v + w * Math.cos(k), w * Math.sin(k)];
}

export function sshEnergy(v: number, w: number, k: number): number {
  const [x, y] = sshD(v, w, k);
  return Math.hypot(x, y);
}

/** Winding number of d(k) around the origin over the Brillouin zone; null when the gap closes (v = w). */
export function sshWinding(v: number, w: number, samples = 2048): number | null {
  if (Math.abs(Math.abs(v) - Math.abs(w)) < 1e-9) return null;
  let total = 0;
  let [px, py] = sshD(v, w, -Math.PI);
  let prev = Math.atan2(py, px);
  for (let i = 1; i <= samples; i++) {
    const k = -Math.PI + (TAU * i) / samples;
    [px, py] = sshD(v, w, k);
    const a = Math.atan2(py, px);
    let da = a - prev;
    if (da > Math.PI) da -= TAU;
    if (da < -Math.PI) da += TAU;
    total += da;
    prev = a;
  }
  return Math.round(total / TAU);
}

/**
 * Eigen-decomposition of a real symmetric tridiagonal matrix by the implicit QL algorithm.
 * `diag` has length n; `off[i]` couples sites i and i+1 (length n-1).
 * Returns eigenvalues in ascending order and the matching normalised eigenvectors.
 */
export function tridiagonalEigen(diag: number[], off: number[]): { values: number[]; vectors: number[][] } {
  const n = diag.length;
  const d = diag.slice();
  const e = [...off, 0];
  const z: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  const EPS = 2.220446049250313e-16;

  for (let l = 0; l < n; l++) {
    let iter = 0;
    let m: number;
    do {
      for (m = l; m < n - 1; m++) {
        const dd = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) <= EPS * dd) break;
      }
      if (m !== l) {
        if (iter++ === 64) throw new Error("tridiagonalEigen: no convergence");
        let g = (d[l + 1] - d[l]) / (2 * e[l]);
        let r = Math.hypot(g, 1);
        g = d[m] - d[l] + e[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
        let s = 1;
        let c = 1;
        let p = 0;
        let underflow = false;
        for (let i = m - 1; i >= l; i--) {
          let f = s * e[i];
          const b = c * e[i];
          r = Math.hypot(f, g);
          e[i + 1] = r;
          if (r === 0) {
            d[i + 1] -= p;
            e[m] = 0;
            underflow = true;
            break;
          }
          s = f / r;
          c = g / r;
          g = d[i + 1] - p;
          r = (d[i] - g) * s + 2 * c * b;
          p = s * r;
          d[i + 1] = g + p;
          g = c * r - b;
          for (let k = 0; k < n; k++) {
            f = z[k][i + 1];
            z[k][i + 1] = s * z[k][i] + c * f;
            z[k][i] = c * z[k][i] - s * f;
          }
        }
        if (underflow) continue;
        d[l] -= p;
        e[l] = g;
        e[m] = 0;
      }
    } while (m !== l);
  }

  const order = d.map((_, i) => i).sort((a, b) => d[a] - d[b]);
  return {
    values: order.map((i) => d[i]),
    vectors: order.map((j) => z.map((row) => row[j])),
  };
}

/** Open SSH chain of `cells` unit cells (2·cells sites): alternating hoppings v (intra-cell) and w (inter-cell). */
export function sshOpenChain(v: number, w: number, cells: number) {
  const n = 2 * cells;
  const off = Array.from({ length: n - 1 }, (_, i) => (i % 2 === 0 ? v : w));
  return tridiagonalEigen(new Array(n).fill(0), off);
}

/* ------------------------------------------------------------------ 2D lattices */

export type Lattice = "square" | "honeycomb";

/** Square lattice: E = −2t(cos kx + cos ky) − 4t′ cos kx cos ky (one band). */
export function squareEnergy(t: number, tp: number, kx: number, ky: number): number {
  return -2 * t * (Math.cos(kx) + Math.cos(ky)) - 4 * tp * Math.cos(kx) * Math.cos(ky);
}

/** Nearest-neighbour vectors of the honeycomb lattice (C–C distance 1). */
export const HONEYCOMB_DELTAS: Vec2[] = [
  [1, 0],
  [-0.5, SQRT3 / 2],
  [-0.5, -SQRT3 / 2],
];

/** |f(k)| with f(k) = Σ_δ e^{ik·δ}. */
export function honeycombF(kx: number, ky: number): number {
  let re = 0;
  let im = 0;
  for (const [dx, dy] of HONEYCOMB_DELTAS) {
    const ph = kx * dx + ky * dy;
    re += Math.cos(ph);
    im += Math.sin(ph);
  }
  return Math.hypot(re, im);
}

/** Honeycomb (graphene) bands with a sublattice mass Δ: E± = ±√(Δ² + t²|f(k)|²). Returns the upper band. */
export function honeycombEnergy(t: number, delta: number, kx: number, ky: number): number {
  const f = honeycombF(kx, ky);
  return Math.sqrt(delta * delta + t * t * f * f);
}

export type ModelParams = { lattice: Lattice; t: number; second: number };

/** All band energies at k, ascending. `second` is t′ (square) or Δ (honeycomb). */
export function bandsAt(p: ModelParams, kx: number, ky: number): number[] {
  if (p.lattice === "square") return [squareEnergy(p.t, p.second, kx, ky)];
  const e = honeycombEnergy(p.t, p.second, kx, ky);
  return [-e, e];
}

export const HIGH_SYMMETRY: Record<Lattice, { label: string; k: Vec2 }[]> = {
  square: [
    { label: "Γ", k: [0, 0] },
    { label: "X", k: [Math.PI, 0] },
    { label: "M", k: [Math.PI, Math.PI] },
    { label: "Γ", k: [0, 0] },
  ],
  honeycomb: [
    { label: "Γ", k: [0, 0] },
    { label: "M", k: [TAU / 3, 0] },
    { label: "K", k: [TAU / 3, TAU / (3 * SQRT3)] },
    { label: "Γ", k: [0, 0] },
  ],
};

/** First Brillouin zone boundary, counter-clockwise. */
export function brillouinZone(lattice: Lattice): Vec2[] {
  if (lattice === "square") {
    const p = Math.PI;
    return [[-p, -p], [p, -p], [p, p], [-p, p]];
  }
  const r = (4 * Math.PI) / (3 * SQRT3); // |K|
  return Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return [r * Math.cos(a), r * Math.sin(a)] as Vec2;
  });
}

/** Point-in-convex-polygon test (polygon counter-clockwise). */
export function insidePolygon(poly: Vec2[], x: number, y: number): boolean {
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    if ((bx - ax) * (y - ay) - (by - ay) * (x - ax) < -1e-12) return false;
  }
  return true;
}

/** Sample a piecewise-linear k-path; `s` is cumulative path length, `ticks` mark the vertices. */
export function samplePath(lattice: Lattice, perUnit = 60) {
  const pts = HIGH_SYMMETRY[lattice];
  const ks: Vec2[] = [];
  const s: number[] = [];
  const ticks: { label: string; s: number }[] = [{ label: pts[0].label, s: 0 }];
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i].k;
    const [bx, by] = pts[i + 1].k;
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(8, Math.round(len * perUnit));
    for (let j = i === 0 ? 0 : 1; j <= steps; j++) {
      const f = j / steps;
      ks.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
      s.push(acc + len * f);
    }
    acc += len;
    ticks.push({ label: pts[i + 1].label, s: acc });
  }
  return { ks, s, ticks, length: acc };
}

/**
 * Density of states by uniform sampling of the primitive reciprocal cell, Gaussian-broadened.
 * Normalised so that ∫ g(E) dE equals the number of bands.
 */
export function densityOfStates(p: ModelParams, grid = 160, bins = 200, sigma = 0.06) {
  const energies: number[] = [];
  if (p.lattice === "square") {
    for (let i = 0; i < grid; i++)
      for (let j = 0; j < grid; j++)
        energies.push(...bandsAt(p, -Math.PI + (TAU * i) / grid, -Math.PI + (TAU * j) / grid));
  } else {
    // reciprocal vectors of a1 = (3/2, √3/2), a2 = (3/2, −√3/2)
    const b1: Vec2 = [TAU / 3, TAU / SQRT3];
    const b2: Vec2 = [TAU / 3, -TAU / SQRT3];
    for (let i = 0; i < grid; i++)
      for (let j = 0; j < grid; j++) {
        const u = (i + 0.5) / grid;
        const v = (j + 0.5) / grid;
        energies.push(...bandsAt(p, u * b1[0] + v * b2[0], u * b1[1] + v * b2[1]));
      }
  }
  let lo = Infinity;
  let hi = -Infinity;
  for (const en of energies) {
    if (en < lo) lo = en;
    if (en > hi) hi = en;
  }
  lo -= 4 * sigma;
  hi += 4 * sigma;
  const dE = (hi - lo) / (bins - 1);
  const E = Array.from({ length: bins }, (_, i) => lo + i * dE);
  const g = new Array(bins).fill(0);
  const norm = 1 / (sigma * Math.sqrt(TAU) * (grid * grid));
  const reach = Math.ceil((4 * sigma) / dE);
  for (const en of energies) {
    const c = Math.round((en - lo) / dE);
    for (let b = Math.max(0, c - reach); b <= Math.min(bins - 1, c + reach); b++) {
      const x = (E[b] - en) / sigma;
      g[b] += Math.exp(-0.5 * x * x) * norm;
    }
  }
  return { E, g };
}

/** Direct band gap of the model (0 for the single-band square lattice). */
export function bandGap(p: ModelParams): number {
  return p.lattice === "honeycomb" ? 2 * Math.abs(p.second) : 0;
}
