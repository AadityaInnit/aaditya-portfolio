import { describe, expect, it } from "vitest";
import {
  bandsAt, brillouinZone, densityOfStates, honeycombEnergy, honeycombF, insidePolygon, samplePath,
  squareEnergy, sshEnergy, sshOpenChain, sshWinding, tridiagonalEigen,
} from "../src/lib/physics";

describe("tridiagonal eigensolver", () => {
  it("reproduces the analytic spectrum of a uniform open chain", () => {
    const n = 25;
    const t = 1.3;
    const { values } = tridiagonalEigen(new Array(n).fill(0), new Array(n - 1).fill(-t));
    const exact = Array.from({ length: n }, (_, i) => -2 * t * Math.cos(((i + 1) * Math.PI) / (n + 1))).sort((a, b) => a - b);
    values.forEach((v, i) => expect(v).toBeCloseTo(exact[i], 10));
  });

  it("returns orthonormal eigenvectors that satisfy H v = E v", () => {
    const diag = [0.3, -1, 2, 0.5, 0];
    const off = [1, 0.4, -0.7, 1.2];
    const { values, vectors } = tridiagonalEigen(diag, off);
    vectors.forEach((v, j) => {
      expect(v.reduce((s, x) => s + x * x, 0)).toBeCloseTo(1, 10);
      for (let i = 0; i < diag.length; i++) {
        const hv = diag[i] * v[i] + (i > 0 ? off[i - 1] * v[i - 1] : 0) + (i < diag.length - 1 ? off[i] * v[i + 1] : 0);
        expect(hv).toBeCloseTo(values[j] * v[i], 10);
      }
    });
    expect(vectors[0].reduce((s, x, i) => s + x * vectors[1][i], 0)).toBeCloseTo(0, 10);
  });
});

describe("SSH chain", () => {
  it("has gap 2|v − w| at the zone boundary", () => {
    expect(2 * sshEnergy(0.4, 1.1, Math.PI)).toBeCloseTo(2 * 0.7, 12);
    expect(sshEnergy(0.4, 1.1, 0)).toBeCloseTo(1.5, 12);
  });

  it("winding number is 1 in the topological phase, 0 in the trivial phase, undefined at closing", () => {
    expect(sshWinding(0.5, 1)).toBe(1);
    expect(sshWinding(1, 0.5)).toBe(0);
    expect(sshWinding(1, 1)).toBeNull();
  });

  it("an open chain hosts two zero-energy edge modes only when w > v", () => {
    const zeroModes = (v: number, w: number) => sshOpenChain(v, w, 30).values.filter((e) => Math.abs(e) < 1e-3).length;
    expect(zeroModes(0.5, 1)).toBe(2);
    expect(zeroModes(1, 0.5)).toBe(0);
  });

  it("edge modes are localised at the chain ends", () => {
    const { values, vectors } = sshOpenChain(0.3, 1, 30);
    const j = values.findIndex((e) => Math.abs(e) < 1e-6);
    const prob = vectors[j].map((x) => x * x);
    const ends = prob.slice(0, 6).reduce((a, b) => a + b, 0) + prob.slice(-6).reduce((a, b) => a + b, 0);
    expect(ends).toBeGreaterThan(0.95);
  });
});

describe("2D lattices", () => {
  it("square lattice band edges", () => {
    expect(squareEnergy(1, 0, 0, 0)).toBeCloseTo(-4, 12);
    expect(squareEnergy(1, 0, Math.PI, Math.PI)).toBeCloseTo(4, 12);
    expect(squareEnergy(1, 0.2, 0, 0)).toBeCloseTo(-4.8, 12);
  });

  it("honeycomb: Dirac point at K, |f(Γ)| = 3, mass gap Δ", () => {
    const K = [(2 * Math.PI) / 3, (2 * Math.PI) / (3 * Math.sqrt(3))] as const;
    expect(honeycombF(...K)).toBeCloseTo(0, 12);
    expect(honeycombF(0, 0)).toBeCloseTo(3, 12);
    expect(honeycombEnergy(2.7, 0.4, ...K)).toBeCloseTo(0.4, 12);
    expect(bandsAt({ lattice: "honeycomb", t: 1, second: 0 }, 0, 0)).toEqual([-3, 3]);
  });

  it("BZ hexagon vertices are Dirac points; Γ is inside, 2K is outside", () => {
    const bz = brillouinZone("honeycomb");
    bz.forEach(([x, y]) => expect(honeycombF(x, y)).toBeCloseTo(0, 10));
    expect(insidePolygon(bz, 0, 0)).toBe(true);
    expect(insidePolygon(bz, 2 * bz[0][0], 2 * bz[0][1])).toBe(false);
  });

  it("k-path ends where it starts and ticks mark Γ-X-M-Γ", () => {
    const p = samplePath("square");
    expect(p.ticks.map((t) => t.label).join("")).toBe("ΓXMΓ");
    expect(p.ks[0]).toEqual([0, 0]);
    expect(p.ks.at(-1)![0]).toBeCloseTo(0, 12);
    expect(p.s.at(-1)).toBeCloseTo(p.length, 12);
  });

  it("DOS integrates to the number of bands", () => {
    for (const lattice of ["square", "honeycomb"] as const) {
      const { E, g } = densityOfStates({ lattice, t: 1, second: 0.1 }, 80, 300);
      const dE = E[1] - E[0];
      const total = g.reduce((a, b) => a + b, 0) * dE;
      expect(total).toBeCloseTo(lattice === "square" ? 1 : 2, 2);
    }
  });
});
