"use client";

import { useEffect, useRef, useState } from "react";
import { Btn, Frame, Slider, Stat, cssVar, fitCanvas } from "./Frame";

const G = 9.81;

/**
 * A point-mass car on a skidpad circle. Lateral acceleration is v²/r; when it exceeds the friction limit μg
 * the car leaves the circle along its tangent and spins out. A friction-circle (g-g) gauge shows the margin.
 */
export function SkidpadPlay() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [r, setR] = useState(9.1);
  const [v, setV] = useState(11);
  const [mu, setMu] = useState(1.5);
  const params = useRef({ r, v, mu });
  const state = useRef({ th: 0, sliding: false, x: 0, y: 0, vx: 0, vy: 0, spin: 0, laps: 0, trail: [] as [number, number][] });
  const [slid, setSlid] = useState(false);
  useEffect(() => { params.current = { r, v, mu }; }, [r, v, mu]);

  const reset = () => { state.current = { th: 0, sliding: false, x: 0, y: 0, vx: 0, vy: 0, spin: 0, laps: 0, trail: [] }; setSlid(false); };

  useEffect(() => {
    let raf = 0, last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000); last = t;
      const { r, v, mu } = params.current, s = state.current;
      const ay = (v * v) / r, lim = mu * G;
      if (!s.sliding) {
        s.th += (v / r) * dt;
        s.x = r * Math.cos(s.th); s.y = r * Math.sin(s.th);
        if (ay > lim) { s.sliding = true; s.vx = -v * Math.sin(s.th); s.vy = v * Math.cos(s.th); setSlid(true); }
      } else {
        s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - 0.6 * dt; s.vy *= 1 - 0.6 * dt; s.spin += 8 * dt;
      }
      s.trail.push([s.x, s.y]); if (s.trail.length > 90) s.trail.shift();

      const { ctx, w, h } = fitCanvas(ref.current!);
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.4, cy = h / 2, sc = Math.min(w * 0.4, h) / 2 / 16;
      const P = (x: number, y: number) => [cx + x * sc, cy - y * sc] as const;
      // track: 3 m wide band around the driven radius
      ctx.strokeStyle = cssVar("--rule"); ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.arc(cx, cy, r * sc, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1; ctx.setLineDash([3, 5]); ctx.strokeStyle = cssVar("--muted"); ctx.beginPath(); ctx.arc(cx, cy, r * sc, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // trail
      ctx.strokeStyle = s.sliding ? cssVar("--accent") : cssVar("--sea"); ctx.lineWidth = 2; ctx.beginPath();
      s.trail.forEach(([x, y], i) => { const [px, py] = P(x, y); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
      ctx.stroke();
      // car
      const [px, py] = P(s.x, s.y);
      const heading = s.sliding ? Math.atan2(-s.vy, s.vx) + s.spin : -(s.th + Math.PI / 2);
      ctx.save(); ctx.translate(px, py); ctx.rotate(heading);
      ctx.fillStyle = cssVar("--ink"); ctx.fillRect(-1.55 * sc, -0.7 * sc, 3.1 * sc, 1.4 * sc);
      ctx.fillStyle = cssVar("--accent"); ctx.fillRect(1.1 * sc, -0.7 * sc, 0.45 * sc, 1.4 * sc);
      ctx.restore();

      // g-g gauge
      const gx = w * 0.82, gy = h / 2, gr = Math.min(w * 0.14, h * 0.36);
      ctx.strokeStyle = cssVar("--rule"); ctx.lineWidth = 1;
      for (const k of [0.5, 1, 1.5, 2]) { ctx.beginPath(); ctx.arc(gx, gy, (k / 2) * gr, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = cssVar("--sea"); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, (mu / 2) * gr, 0, Math.PI * 2); ctx.stroke();
      const dotR = Math.min(2.2, ay / G) / 2 * gr;
      ctx.fillStyle = ay > lim ? cssVar("--accent") : cssVar("--ink");
      ctx.beginPath(); ctx.arc(gx + dotR, gy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cssVar("--muted"); ctx.font = "10px ui-monospace, monospace"; ctx.textAlign = "center";
      ctx.fillText("g-g · lateral", gx, gy + gr + 16); ctx.fillText("μ", gx + (mu / 2) * gr, gy - 6);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const ay = (v * v) / r / G;
  const vmax = Math.sqrt(mu * G * r);
  return (
    <Frame
      title="Skidpad"
      note="point mass, steady state, no load transfer"
      controls={<>
        <Slider label="Speed" value={v} min={4} max={18} step={0.1} onChange={setV} fmt={(x) => `${x.toFixed(1)} m/s`} />
        <Slider label="Radius" value={r} min={6} max={14} step={0.05} onChange={setR} fmt={(x) => `${x.toFixed(1)} m`} />
        <Slider label="μ" value={mu} min={0.6} max={2} step={0.01} onChange={setMu} fmt={(x) => x.toFixed(2)} />
        {slid && <Btn onClick={reset}>Back on track</Btn>}
      </>}
      readout={<>
        <Stat k="a_y" v={`${ay.toFixed(2)} g`} />
        <Stat k="v_max" v={`${vmax.toFixed(1)} m/s`} />
        <Stat k="lap" v={`${((2 * Math.PI * r) / v).toFixed(2)} s`} />
        <Stat k="margin" v={`${Math.round((1 - ay / mu) * 100)}%`} />
      </>}
    >
      <canvas ref={ref} className="block h-[340px] w-full" role="img" aria-label="Car on a skidpad circle with a friction-circle gauge" />
      {slid && <p className="absolute left-5 top-4 font-mono text-[11px] uppercase tracking-[0.16em] text-accent rise">Grip exceeded: v²/r &gt; μg</p>}
    </Frame>
  );
}
