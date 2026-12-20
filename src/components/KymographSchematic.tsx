/**
 * Explanatory drawing of the spectral-kymograph pipeline (zeroth-order detection → first-order spectra →
 * wavelength-vs-time kymograph). Hand-drawn geometry only: it contains no measured data.
 */
export function KymographSchematic() {
  const emitters = [70, 128, 196, 248];
  return (
    <figure>
      <div className="mat">
        <svg viewBox="0 0 960 420" role="img" aria-labelledby="kymo-title kymo-desc" className="h-auto w-full text-ink">
          <title id="kymo-title">Schematic of the spectral kymograph pipeline</title>
          <desc id="kymo-desc">
            A camera frame split by a transmission grating into a zeroth-order region, where emitters appear as points, and a
            first-order region, where each emitter appears as a spectrum. Each spectrum, stacked over time, forms a kymograph
            of wavelength against time.
          </desc>
          <defs>
            <linearGradient id="spec" x1="0" x2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0" />
              <stop offset="0.45" stopColor="var(--accent)" stopOpacity="0.95" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0L10 5L0 10z" fill="currentColor" />
            </marker>
          </defs>

          {/* camera frame */}
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="30" y="40" width="420" height="300" />
            <line x1="150" y1="40" x2="150" y2="340" strokeDasharray="3 5" />
            <line x1="185" y1="40" x2="185" y2="340" strokeDasharray="3 5" />
          </g>
          <g className="font-mono" fontSize="12" fill="currentColor">
            <text x="38" y="30">zeroth order</text>
            <text x="190" y="30">first order (spectra)</text>
            <text x="153" y="362" opacity="0.7">gap</text>
          </g>
          {emitters.map((y) => (
            <g key={y}>
              <circle cx={90} cy={y + 40} r="5" fill="var(--accent)" />
              <circle cx={90} cy={y + 40} r="11" fill="none" stroke="var(--accent)" strokeOpacity="0.35" />
              <rect x="215" y={y + 35} width="200" height="10" fill="url(#spec)" />
            </g>
          ))}

          {/* arrow to kymograph */}
          <line x1="466" y1="190" x2="552" y2="190" stroke="currentColor" markerEnd="url(#arrow)" />
          <text x="466" y="178" className="font-mono" fontSize="11" fill="currentColor">stack over t</text>

          {/* kymograph: wavelength (x) vs time (y), with blinking and a spectral jump */}
          <g>
            <rect x="580" y="40" width="340" height="300" fill="none" stroke="currentColor" />
            {Array.from({ length: 30 }, (_, i) => {
              const on = ![7, 8, 17, 18, 19].includes(i);
              const shift = i >= 20 ? 14 : 0;
              return on ? <rect key={i} x={690 + shift} y={44 + i * 9.8} width="120" height="8" fill="url(#spec)" /> : null;
            })}
            <g className="font-mono" fontSize="12" fill="currentColor">
              <text x="700" y="362">wavelength λ →</text>
              <text x="570" y="200" transform="rotate(-90 570 200)" textAnchor="middle" fontSize="11">time t →</text>
              <text x="818" y="125" fontSize="11">off (blinking)</text>
              <text x="818" y="262" fontSize="11">spectral shift</text>
            </g>
          </g>
        </svg>
      </div>
      <figcaption className="mt-3 font-serif text-[0.95rem] leading-snug text-muted">
        <span className="smallcaps text-ink">Schematic.</span> How the pipeline reads a frame: emitters are found in the
        zeroth-order image and their spectra in the first-order region; stacking each spectrum over time gives a kymograph.
        A drawing, not data.
      </figcaption>
    </figure>
  );
}
