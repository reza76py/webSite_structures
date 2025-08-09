import React, { useMemo } from "react";

/**
 * BeamViz — V0: Simply Supported Beam with full-span UDL
 * Shows: beam + pin/roller supports + UDL arrows + M(x) diagram (parabolic)
 * Props:
 *  - L (m)   — span
 *  - w (kN/m) — UDL
 */
export default function BeamViz({ L, w }: { L: number; w: number }) {
  // SVG canvas setup
  const W = 820;        // total width px
  const H = 320;        // total height px
  const pad = 40;       // padding
  const beamY = 110;    // y position of beam line
  const leftX = pad;
  const rightX = W - pad;
  const spanPx = rightX - leftX;

  // sample the moment diagram: M(x) = w * x * (L - x) / 2  (kN·m)
  const samples = useMemo(() => {
    const N = 50;
    const pts: { x: number; M: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const x = (L * i) / N; // m
      const M = w * x * (L - x) / 2; // kN·m (for UDL on simple span)
      pts.push({ x, M });
    }
    return pts;
  }, [L, w]);

  const Mmax = useMemo(() => (w * L * L) / 8, [L, w]); // kN·m
  const diagramTop = 230;  // where diagram baseline sits
  const diagramHeight = 80; // max height in px for Mmax

  // build SVG polyline/path for M diagram (scaled)
  const momentPath = useMemo(() => {
    const d: string[] = [];
    // baseline start
    d.push(`M ${leftX} ${diagramTop}`);
    // curve
    samples.forEach(({ x, M }, i) => {
      const t = x / L;                  // 0..1
      const px = leftX + t * spanPx;    // map to pixel x
      const h = Mmax > 0 ? (M / Mmax) * diagramHeight : 0;
      const py = diagramTop - h;        // up is negative
      d.push(`${i === 0 ? "" : "L"} ${px} ${py}`);
    });
    // back to baseline end
    d.push(`L ${rightX} ${diagramTop}`);
    // close
    d.push("Z");
    return d.join(" ");
  }, [samples, L, leftX, rightX, spanPx, diagramTop, diagramHeight, Mmax]);

  // build UDL arrows across span
  const udlArrows = useMemo(() => {
    const n = Math.max(6, Math.floor(spanPx / 100));
    const arr = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = leftX + t * spanPx;
      arr.push(
        <g key={i}>
          <line x1={x} y1={beamY - 30} x2={x} y2={beamY - 2} stroke="currentColor" />
          <polygon points={`${x},${beamY-2} ${x-4},${beamY-8} ${x+4},${beamY-8}`} fill="currentColor" />
        </g>
      );
    }
    return arr;
  }, [leftX, spanPx, beamY]);

  return (
    <div className="card-dark">
      <div className="results-title">Beam Visualisation</div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="auto" style={{ display: "block" }}>
        {/* background */}
        <rect x={0} y={0} width={W} height={H} fill="none" />

        {/* UDL label */}
        <text x={leftX} y={beamY - 40} fontSize="12" fill="currentColor">UDL w = {w} kN/m</text>

        {/* UDL arrows */}
        {udlArrows}

        {/* Beam line */}
        <line x1={leftX} x2={rightX} y1={beamY} y2={beamY} stroke="currentColor" strokeWidth={4} />

        {/* Supports: left pin, right roller */}
        {/* Left pin (triangle) */}
        <polygon
          points={`${leftX},${beamY+2} ${leftX-16},${beamY+28} ${leftX+16},${beamY+28}`}
          fill="currentColor"
        />
        {/* Right roller: triangle + small rollers */}
        <polygon
          points={`${rightX},${beamY+2} ${rightX-16},${beamY+28} ${rightX+16},${beamY+28}`}
          fill="currentColor"
        />
        <circle cx={rightX-8} cy={beamY+34} r={4} fill="currentColor" />
        <circle cx={rightX+8} cy={beamY+34} r={4} fill="currentColor" />

        {/* Dimension / span label */}
        <line x1={leftX} y1={beamY+60} x2={rightX} y2={beamY+60} stroke="currentColor" strokeDasharray="6 6" />
        <text x={(leftX+rightX)/2} y={beamY+76} fontSize="12" textAnchor="middle" fill="currentColor">
          L = {L} m
        </text>

        {/* Moment diagram (filled) */}
        <path d={momentPath} fill="rgba(99,102,241,0.25)" stroke="currentColor" />
        <text x={leftX} y={diagramTop - diagramHeight - 8} fontSize="12" fill="currentColor">
          M(x), Mmax = {(Mmax).toFixed(3)} kN·m
        </text>

        {/* Diagram baseline */}
        <line x1={leftX} y1={diagramTop} x2={rightX} y2={diagramTop} stroke="currentColor" strokeDasharray="4 4" />
      </svg>
    </div>
  );
}
