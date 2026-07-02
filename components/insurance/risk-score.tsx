"use client"

import { useState } from "react"
import { Sidebar, Topbar } from "./ui"

// ─── Data ─────────────────────────────────────────────────────────────────────

const SCORE = 13

const RADAR_CATS = [
  { key: "death",  label: "Death",       current: 80, target: 100 },
  { key: "tpd",    label: "TPD",         current: 30, target: 100 },
  { key: "ltc",    label: "LTC",         current: 40, target: 100 },
  { key: "dis",    label: "Disability",  current: 0,  target: 100 },
  { key: "eci",    label: "Early CI",    current: 0,  target: 100 },
  { key: "ci",     label: "Adv. CI",     current: 20, target: 100 },
  { key: "pa",     label: "PA",          current: 0,  target: 100 },
  { key: "hs",     label: "H&S",         current: 95, target: 100 },
]

const RING_CATS = [
  { label: "Death",       pct: 80, color: "#3B6D11", bg: "#EAF3DE" },
  { label: "H&S",         pct: 95, color: "#3B6D11", bg: "#EAF3DE" },
  { label: "TPD",         pct: 30, color: "#854F0B", bg: "#FAEEDA" },
  { label: "Adv. CI",     pct: 20, color: "#854F0B", bg: "#FAEEDA" },
  { label: "LTC",         pct: 40, color: "#854F0B", bg: "#FAEEDA" },
  { label: "Disability",  pct: 0,  color: "#A32D2D", bg: "#FCEBEB" },
  { label: "Early CI",    pct: 0,  color: "#A32D2D", bg: "#FCEBEB" },
  { label: "PA",          pct: 0,  color: "#A32D2D", bg: "#FCEBEB" },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const s = polarToCartesian(cx, cy, r, startDeg)
  const e = polarToCartesian(cx, cy, r, endDeg)
  const large = endDeg - startDeg > 180 ? 1 : 0
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`
}

function radarPoint(cx: number, cy: number, r: number, index: number, total: number, pct: number) {
  const angle = (index * 360) / total - 90
  const rad = (angle * Math.PI) / 180
  const dist = r * (pct / 100)
  return { x: cx + dist * Math.cos(rad), y: cy + dist * Math.sin(rad) }
}

// ─── Score gauge ──────────────────────────────────────────────────────────────

function ScoreGauge({ score }: { score: number }) {
  // Hard-coded semi-circle: left (20,110) → arc down → right (240,110)
  // Center (130,110), radius 110, goes UPWARD (the open top half)
  // M 20 110 A 110 110 0 0 1 240 110
  // This draws the TOP semi-circle (left → up → right)

  const scoreColor = score < 30 ? "#E05252" : score < 60 ? "#E08C2A" : "#3B6D11"
  const scoreLabel = score < 30 ? "Lacking" : score < 60 ? "Fair" : "Good"
  const pillBg = score < 30 ? "#FCEBEB" : score < 60 ? "#FAEEDA" : "#EAF3DE"
  const pillColor = score < 30 ? "#A32D2D" : score < 60 ? "#854F0B" : "#3B6D11"

  // Fill: 13% of the arc from the left
  // Semi-circle spans 180°. 13% = 23.4°
  // Angle from left (180°) going counterclockwise: 180° - 23.4° = 156.6°
  // In standard coords (0=right, CCW positive):
  // x = 130 + 110×cos(156.6°) = 130 - 101 = 29 → ~29
  // y = 110 - 110×sin(156.6°) = 110 - 44 = 66 → ~66
  const fillAngleDeg = 180 - (score / 100) * 180
  const fillRad = (fillAngleDeg * Math.PI) / 180
  const fx = 130 + 110 * Math.cos(fillRad)
  const fy = 110 - 110 * Math.sin(fillRad)
  const fillLarge = score > 50 ? 1 : 0

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={260} height={130} viewBox="0 0 260 120" role="img" aria-label={`Risk score ${score} out of 100`}>
        {/* Gray track: full top semi-circle */}
        <path d="M 20 110 A 110 110 0 0 1 240 110" fill="none" stroke="#E8E6E0" strokeWidth="14" strokeLinecap="round" />
        {/* Score fill: partial arc from left */}
        <path d={`M 20 110 A 110 110 0 ${fillLarge} 1 ${fx.toFixed(1)} ${fy.toFixed(1)}`} fill="none" stroke={scoreColor} strokeWidth="14" strokeLinecap="round" />
        {/* Score text */}
        <text x="130" y="88" textAnchor="middle" fontSize="36" fontWeight="700" fill={scoreColor}>{score}</text>
        <text x="130" y="108" textAnchor="middle" fontSize="11" fill="#888780">out of 100</text>
      </svg>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
        <span style={{ fontSize: 13, color: "#5F5E5A" }}>Coverage risk score</span>
        <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: pillBg, color: pillColor }}>
          {scoreLabel}
        </span>
      </div>
      <div style={{ fontSize: 12, color: "#888780", marginTop: 8, textAlign: "center", maxWidth: 220 }}>
        Mark is significantly underinsured across 5 of 8 coverage categories.
      </div>
    </div>
  )
}

// ─── Radar chart ─────────────────────────────────────────────────────────────

function RadarChart() {
  const cx = 160, cy = 160, maxR = 110, n = RADAR_CATS.length
  const rings = [20, 40, 60, 80, 100]

  // Target polygon (full coverage)
  const targetPts = RADAR_CATS.map((_, i) => {
    const pt = radarPoint(cx, cy, maxR, i, n, 100)
    return `${pt.x},${pt.y}`
  }).join(" ")

  // Current polygon
  const currentPts = RADAR_CATS.map((cat, i) => {
    const pt = radarPoint(cx, cy, maxR, i, n, cat.current)
    return `${pt.x},${pt.y}`
  }).join(" ")

  return (
    <svg width={320} height={320} viewBox="0 0 320 320" role="img" aria-label="Coverage radar chart">
      {/* Concentric ring grid lines */}
      {rings.map((pct) => {
        const pts = RADAR_CATS.map((_, i) => {
          const pt = radarPoint(cx, cy, maxR, i, n, pct)
          return `${pt.x},${pt.y}`
        }).join(" ")
        return (
          <polygon key={pct} points={pts} fill="none" stroke="#E8E6E0" strokeWidth="1" />
        )
      })}

      {/* Radial axis lines */}
      {RADAR_CATS.map((_, i) => {
        const outer = radarPoint(cx, cy, maxR, i, n, 100)
        return (
          <line key={i} x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#E8E6E0" strokeWidth="1" />
        )
      })}

      {/* Target area (full coverage reference) */}
      <polygon points={targetPts} fill="#E8E6E0" fillOpacity="0.25" stroke="#D3D1C7" strokeWidth="1" strokeDasharray="4 3" />

      {/* Current coverage polygon */}
      <polygon points={currentPts} fill="#185FA5" fillOpacity="0.15" stroke="#185FA5" strokeWidth="2" strokeLinejoin="round" />

      {/* Data points */}
      {RADAR_CATS.map((cat, i) => {
        const pt = radarPoint(cx, cy, maxR, i, n, cat.current)
        const color = cat.current === 0 ? "#E05252" : cat.current < 50 ? "#E08C2A" : "#3B6D11"
        return (
          <circle key={i} cx={pt.x} cy={pt.y} r="4" fill={color} stroke="#fff" strokeWidth="1.5" />
        )
      })}

      {/* Category labels */}
      {RADAR_CATS.map((cat, i) => {
        const labelPt = radarPoint(cx, cy, maxR + 22, i, n, 100)
        const anchor = labelPt.x < cx - 5 ? "end" : labelPt.x > cx + 5 ? "start" : "middle"
        return (
          <text
            key={i}
            x={labelPt.x}
            y={labelPt.y + 4}
            textAnchor={anchor}
            fontSize="11"
            fontWeight="500"
            fill="#5F5E5A"
          >
            {cat.label}
          </text>
        )
      })}
    </svg>
  )
}

// ─── Radial bar chart (coverage rings) ───────────────────────────────────────

function CoverageRings() {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {RING_CATS.map((cat) => {
        const isHovered = hovered === cat.label
        return (
          <div
            key={cat.label}
            onMouseEnter={() => setHovered(cat.label)}
            onMouseLeave={() => setHovered(null)}
            style={{ display: "flex", alignItems: "center", gap: 12, opacity: hovered && !isHovered ? 0.5 : 1, transition: "opacity 0.15s" }}
          >
            <div style={{ width: 80, fontSize: 12, color: "#5F5E5A", textAlign: "right", flexShrink: 0 }}>
              {cat.label}
            </div>
            <div style={{ flex: 1, background: cat.bg, borderRadius: 99, height: 10, position: "relative" }}>
              <div style={{
                width: `${cat.pct}%`,
                height: "100%",
                background: cat.color,
                borderRadius: 99,
                transition: "width 0.3s",
              }} />
            </div>
            <div style={{ width: 44, fontSize: 12, fontWeight: 600, color: cat.pct === 0 ? "#A32D2D" : cat.color, textAlign: "right", flexShrink: 0 }}>
              {cat.pct === 0 ? "None" : `${cat.pct}%`}
            </div>
          </div>
        )
      })}
      <div style={{ marginTop: 6, display: "flex", gap: 14 }}>
        {[["#3B6D11", "#EAF3DE", "Covered"], ["#854F0B", "#FAEEDA", "Underinsured"], ["#A32D2D", "#FCEBEB", "Not covered"]].map(([color, bg, label]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 10, height: 10, borderRadius: 99, background: color }} />
            <span style={{ fontSize: 11, color: "#888780" }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function RiskScore() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Risk score" />
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Page header */}
          <div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "#2C2C2A" }}>Mark's risk profile</div>
            <div style={{ fontSize: 13, color: "#888780", marginTop: 3 }}>Age next birthday: 52 · Last updated: today</div>
          </div>

          {/* Top row — gauge + radar */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* Risk score gauge */}
            <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", gap: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Risk score</div>
              <div style={{ fontSize: 12, color: "#888780", marginBottom: 16 }}>Overall protection assessment</div>
              <ScoreGauge score={SCORE} />
              <div style={{ marginTop: 20, borderTop: "0.5px solid #F1EFE8", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A" }}>Score breakdown</div>
                {[
                  { label: "Coverage breadth",  val: "2 of 8 categories met",   color: "#A32D2D" },
                  { label: "Premium adequacy",  val: "SGD 12,345 / year",       color: "#2C2C2A" },
                  { label: "Policy status",     val: "1 lapsed policy",         color: "#A32D2D" },
                  { label: "Family protection", val: "2 dependants covered",    color: "#3B6D11" },
                ].map(({ label, val, color }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ color: "#888780" }}>{label}</span>
                    <span style={{ fontWeight: 500, color }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Radar chart */}
            <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Coverage in a nutshell</div>
              <div style={{ fontSize: 12, color: "#888780", marginBottom: 8 }}>Current vs. recommended coverage across all categories</div>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <RadarChart />
              </div>
              <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#888780" }}>
                  <div style={{ width: 24, height: 2, borderTop: "2px dashed #B4B2A9" }} />
                  Target
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#888780" }}>
                  <div style={{ width: 24, height: 2, background: "#185FA5", borderRadius: 1 }} />
                  Current
                </div>
              </div>
            </div>
          </div>

          {/* Bottom row — coverage rings */}
          <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Risk overview</div>
            <div style={{ fontSize: 12, color: "#888780", marginBottom: 20 }}>Coverage adequacy by category — how close each area is to the recommended level for age 52</div>
            <CoverageRings />
          </div>

        </div>
      </div>
    </div>
  )
}