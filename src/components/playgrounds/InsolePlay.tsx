"use client";

import { useState } from "react";
import { Frame, Slider, Stat } from "./Frame";

// sensor positions in the 200 × 440 foot box (heel, lateral midfoot, first metatarsal head, hallux)
const SENSORS = [
  { id: "Heel", x: 100, y: 370 },
  { id: "Midfoot", x: 132, y: 250 },
  { id: "Ball", x: 82, y: 140 },
  { id: "Toe", x: 70, y: 52 },
];

/**
 * The foot-pressure insole, imagined: move the pointer over the sole to place the centre of pressure; each of
 * the four FSR402 positions reads a pressure that falls off with distance, and an alert lights when any
 * reading passes the threshold, as the ESP32 build did with LEDs and a Blynk notification.
 */
export function InsolePlay() {
  const [cop, setCop] = useState({ x: 100, y: 300 });
  const [load, setLoad] = useState(0.7);
  const [thr, setThr] = useState(0.75);
  const read = SENSORS.map((s) => load * Math.exp(-((s.x - cop.x) ** 2 + (s.y - cop.y) ** 2) / (2 * 70 * 70)));
  const alert = read.some((r) => r > thr);

  return (
    <Frame
      title="Insole"
      note="illustrative pressure model, not device data"
      controls={<>
        <Slider label="Body load" value={load} min={0.2} max={1.2} step={0.01} onChange={setLoad} fmt={(v) => v.toFixed(2)} />
        <Slider label="Alert at" value={thr} min={0.3} max={1} step={0.01} onChange={setThr} fmt={(v) => v.toFixed(2)} />
      </>}
      readout={<>{SENSORS.map((s, i) => <Stat key={s.id} k={s.id} v={read[i].toFixed(2)} />)}</>}
    >
      <div className="grid items-center gap-6 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:p-10">
        <svg
          viewBox="0 0 200 440"
          className="mx-auto h-[360px] w-auto touch-none cursor-crosshair"
          role="img"
          aria-label="Sole of a foot with four pressure sensors"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setCop({ x: ((e.clientX - r.left) / r.width) * 200, y: ((e.clientY - r.top) / r.height) * 440 });
          }}
        >
          <defs>
            <radialGradient id="cop">
              <stop offset="0" stopColor="var(--accent)" stopOpacity={0.75 * load} />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
            <clipPath id="sole"><path d="M100 8c-34 0-56 30-58 78-2 40 10 70 6 110-4 46-28 70-26 130 2 56 34 106 80 106s76-40 76-100c0-50-20-80-18-130 2-46 22-74 20-118C178 40 140 8 100 8z" /></clipPath>
          </defs>
          <path d="M100 8c-34 0-56 30-58 78-2 40 10 70 6 110-4 46-28 70-26 130 2 56 34 106 80 106s76-40 76-100c0-50-20-80-18-130 2-46 22-74 20-118C178 40 140 8 100 8z" fill="var(--bg)" stroke="var(--rule)" strokeWidth="2" />
          <g clipPath="url(#sole)"><circle cx={cop.x} cy={cop.y} r="120" fill="url(#cop)" /></g>
          {SENSORS.map((s, i) => (
            <g key={s.id}>
              <circle cx={s.x} cy={s.y} r={10 + read[i] * 10} fill={read[i] > thr ? "var(--accent)" : "var(--sea)"} fillOpacity={0.25 + read[i] * 0.6} />
              <circle cx={s.x} cy={s.y} r="5" fill="var(--ink)" />
            </g>
          ))}
          <circle cx={cop.x} cy={cop.y} r="4" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
        </svg>
        <div className="space-y-4">
          {SENSORS.map((s, i) => (
            <div key={s.id}>
              <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted"><span>FSR · {s.id}</span><span className="figure-mono">{read[i].toFixed(2)}</span></div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-bg">
                <div className={`h-full rounded-full transition-[width] duration-150 ${read[i] > thr ? "bg-accent" : "bg-sea"}`} style={{ width: `${Math.min(100, (read[i] / 1.2) * 100)}%` }} />
              </div>
            </div>
          ))}
          <div className={`flex items-center gap-3 rounded-[4px] border px-4 py-3 transition-colors ${alert ? "border-accent text-accent" : "border-rule text-muted"}`}>
            <span className={`h-3 w-3 rounded-full ${alert ? "animate-pulse bg-accent shadow-[0_0_12px_var(--accent)]" : "bg-rule"}`} />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{alert ? "LED on · notification sent" : "Within limits"}</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}
