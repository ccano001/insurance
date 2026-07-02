"use client"

import type { CSSProperties, ReactElement, ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AGES, C, CATEGORIES, CLIENT, NAV_ITEMS } from "@/lib/insurance-data"

export function Pill({ status, label }: { status: string; label?: string }) {
  const s = C[status] || C.none
  return (
    <span
      style={{
        background: s.bg,
        color: s.text,
        fontSize: 10,
        fontWeight: 500,
        padding: "2px 8px",
        borderRadius: 20,
        display: "inline-block",
        whiteSpace: "nowrap",
      }}
    >
      {label || s.label}
    </span>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  return (
    <div
      style={{
        width: 160,
        flexShrink: 0,
        background: "#F1EFE8",
        borderRight: "0.5px solid #D3D1C7",
        padding: "12px 0",
        minHeight: "100%",
      }}
    >
      <div style={{ padding: "12px 14px 10px", borderBottom: "0.5px solid #D3D1C7", marginBottom: 6 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "#E6F1FB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 500,
            color: "#0C447C",
            marginBottom: 6,
          }}
        >
          {CLIENT.avatar}
        </div>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{CLIENT.name}</div>
        <div style={{ fontSize: 11, color: "#888780" }}>Age next birthday: {CLIENT.age}</div>
      </div>
      {NAV_ITEMS.map((item, i) => {
        const isActive = !!item.href && (item.href === "/" ? pathname === "/" : pathname === item.href)
        const content = (
          <>
            {item.label}
            {item.badge && (
              <span style={{ fontSize: 10, background: "#E6F1FB", color: "#0C447C", padding: "1px 6px", borderRadius: 10 }}>
                {item.badge}
              </span>
            )}
            {item.badgePro && (
              <span style={{ fontSize: 10, background: "#EEEDFE", color: "#3C3489", padding: "1px 6px", borderRadius: 10 }}>
                Pro
              </span>
            )}
          </>
        )
        const style: CSSProperties = {
          padding: "7px 14px",
          fontSize: 13,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          textDecoration: "none",
          color: isActive ? "#185FA5" : "#5F5E5A",
          fontWeight: isActive ? 500 : 400,
          background: isActive ? "#fff" : "transparent",
          borderLeft: isActive ? "2px solid #185FA5" : "2px solid transparent",
        }
        return item.href ? (
          <Link key={`${item.label}-${i}`} href={item.href} style={style}>
            {content}
          </Link>
        ) : (
          <div key={`${item.label}-${i}`} style={style}>
            {content}
          </div>
        )
      })}
    </div>
  )
}

export function Topbar({ crumb, children }: { crumb: string; children?: ReactNode }) {
  return (
    <div
      style={{
        background: "#fff",
        borderBottom: "0.5px solid #D3D1C7",
        padding: "10px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ fontSize: 13, color: "#888780" }}>
        Insurance › <span style={{ color: "#185FA5" }}>{crumb}</span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>{children}</div>
    </div>
  )
}

export function BtnSm({ onClick, children }: { onClick?: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: 12,
        padding: "5px 11px",
        borderRadius: 6,
        border: "0.5px solid #B4B2A9",
        background: "#fff",
        color: "#2C2C2A",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  )
}

export function BtnPrimary({ onClick, children }: { onClick?: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: 12,
        padding: "5px 11px",
        borderRadius: 6,
        border: "none",
        background: "#185FA5",
        color: "#fff",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  )
}

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 10, padding: 14, ...style }}>
      {children}
    </div>
  )
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>{children}</div>
}

export function Gauge() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width="190" height="105" viewBox="0 0 200 110">
        <defs>
          <clipPath id="gc">
            <rect x="0" y="0" width="200" height="100" />
          </clipPath>
        </defs>
        <g clipPath="url(#gc)">
          <path d="M20,100 A80,80 0 0,1 60,27" fill="none" stroke="#F09595" strokeWidth="18" strokeLinecap="butt" />
          <path d="M60,27 A80,80 0 0,1 100,20" fill="none" stroke="#FAC775" strokeWidth="18" strokeLinecap="butt" />
          <path d="M100,20 A80,80 0 0,1 140,27" fill="none" stroke="#C0DD97" strokeWidth="18" strokeLinecap="butt" />
          <path d="M140,27 A80,80 0 0,1 180,100" fill="none" stroke="#639922" strokeWidth="18" strokeLinecap="butt" />
        </g>
        <line x1="100" y1="100" x2="30" y2="68" stroke="#A32D2D" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="100" cy="100" r="6" fill="#A32D2D" />
        <text x="18" y="108" fontSize="9" fill="#888780">0</text>
        <text x="90" y="14" fontSize="9" fill="#888780">50</text>
        <text x="178" y="108" fontSize="9" fill="#888780">100</text>
        <text x="26" y="72" fontSize="8" fill="#A32D2D">Lacking</text>
        <text x="60" y="26" fontSize="8" fill="#854F0B">Not bad</text>
        <text x="114" y="25" fontSize="8" fill="#3B6D11">Good</text>
        <text x="142" y="52" fontSize="8" fill="#27500A">Optimal</text>
      </svg>
      <div style={{ fontSize: 22, fontWeight: 500, color: "#A32D2D", textAlign: "center" }}>
        13 <span style={{ fontSize: 13, color: "#888780", fontWeight: 400 }}>/100</span>
      </div>
      <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>Mark is significantly underinsured</div>
    </div>
  )
}

export function MiniChart({ catKey }: { catKey: string }) {
  const cat = CATEGORIES[catKey]
  const W = 220,
    H = 70,
    pad = { t: 8, r: 8, b: 18, l: 36 }
  const iW = W - pad.l - pad.r,
    iH = H - pad.t - pad.b
  const xStep = iW / (AGES.length - 1)
  const pts = cat.data.map((v, i) => ({ x: pad.l + i * xStep, y: pad.t + iH * (1 - v / cat.max) }))
  const pathD = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(" ")
  const fillD = pathD + ` L${pts[pts.length - 1].x},${pad.t + iH} L${pts[0].x},${pad.t + iH} Z`
  const yLabels = [0, Math.round(cat.max * 0.5), cat.max]
  return (
    <div style={{ background: "#F1EFE8", border: "0.5px solid #D3D1C7", borderRadius: 8, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 500 }}>{cat.label}</span>
        <Pill status={cat.status} />
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        {yLabels.map((v) => {
          const y = pad.t + iH * (1 - v / cat.max)
          return (
            <g key={v}>
              <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="#D3D1C7" strokeWidth="0.5" />
              <text x={pad.l - 4} y={y + 4} fontSize="9" fill="#888780" textAnchor="end">
                {v >= 1000 ? `${v / 1000}K` : v}
              </text>
            </g>
          )
        })}
        {AGES.map(
          (a, i) =>
            i % 3 === 0 && (
              <text key={a} x={pad.l + i * xStep} y={H - 3} fontSize="9" fill="#888780" textAnchor="middle">
                {a}
              </text>
            ),
        )}
        <path d={fillD} fill={cat.color} fillOpacity="0.12" />
        <path d={pathD} fill="none" stroke={cat.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

const ICONS: Record<string, ReactElement> = {
  heart: (
    <path d="M12 21s-7.5-4.6-10-9C.3 8.6 1.8 4 6 4c2.1 0 3.7 1.2 4.5 2.6C11.3 5.2 12.9 4 15 4c4.2 0 5.7 4.6 4 8-2.5 4.4-10 9-10 9z" />
  ),
  print: (
    <path d="M6 9V3h12v6M6 18H4a1 1 0 01-1-1v-6a1 1 0 011-1h16a1 1 0 011 1v6a1 1 0 01-1 1h-2M6 14h12v7H6v-7z" />
  ),
  upload: (
    <path d="M12 16V4m0 0L7 9m5-5l5 5M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
  ),
  share: (
    <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14" />
  ),
  bell: (
    <path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9zM13.73 21a2 2 0 01-3.46 0" />
  ),
  download: (
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
  ),
  trash: (
    <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6" />
  ),
}

export function IconBtn({
  icon,
  title,
  onClick,
  badge,
}: {
  icon: keyof typeof ICONS
  title: string
  onClick?: () => void
  badge?: number
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      style={{
        position: "relative",
        width: 30,
        height: 30,
        borderRadius: 6,
        border: "0.5px solid #B4B2A9",
        background: "#fff",
        color: "#5F5E5A",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[icon]}
      </svg>
      {typeof badge === "number" && badge > 0 && (
        <span
          style={{
            position: "absolute",
            top: -5,
            right: -5,
            minWidth: 15,
            height: 15,
            borderRadius: 8,
            background: "#E24B4A",
            color: "#fff",
            fontSize: 9,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 3px",
          }}
        >
          {badge}
        </span>
      )}
    </button>
  )
}

export function SimpleBarChart({
  data,
  xKey,
  series,
  height = 180,
}: {
  data: Record<string, number>[]
  xKey: string
  series: { key: string; color: string; label: string }[]
  height?: number
}) {
  const W = 600
  const pad = { t: 10, r: 10, b: 26, l: 50 }
  const iW = W - pad.l - pad.r
  const iH = height - pad.t - pad.b
  const maxVal = Math.max(
    1,
    ...data.map((d) => series.reduce((sum, s) => sum + (d[s.key] || 0), 0)),
  )
  const barW = Math.min(28, (iW / data.length) * 0.6)
  const step = iW / data.length
  const yTicks = [0, 0.5, 1].map((f) => Math.round(maxVal * f))

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`}>
      {yTicks.map((v) => {
        const y = pad.t + iH * (1 - v / maxVal)
        return (
          <g key={v}>
            <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="#D3D1C7" strokeWidth="0.5" />
            <text x={pad.l - 6} y={y + 4} fontSize="10" fill="#888780" textAnchor="end">
              {v >= 1000 ? `${Math.round(v / 1000)}K` : v}
            </text>
          </g>
        )
      })}
      {data.map((d, i) => {
        const x = pad.l + i * step + (step - barW) / 2
        let yCursor = pad.t + iH
        return (
          <g key={i}>
            {series.map((s) => {
              const v = d[s.key] || 0
              const h = (v / maxVal) * iH
              yCursor -= h
              return <rect key={s.key} x={x} y={yCursor} width={barW} height={h} fill={s.color} rx="2" />
            })}
            <text x={x + barW / 2} y={height - 8} fontSize="9" fill="#888780" textAnchor="middle">
              {d[xKey]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      aria-label={checked ? "Mark incomplete" : "Mark complete"}
      style={{
        width: 18,
        height: 18,
        borderRadius: 5,
        border: checked ? "none" : "0.5px solid #B4B2A9",
        background: checked ? "#3B6D11" : "#fff",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        fontSize: 11,
      }}
    >
      {checked && "✓"}
    </button>
  )
}

export function Sparkline({ catKey }: { catKey: string }) {
  const cat = CATEGORIES[catKey]
  const path = cat.status === "optimal" ? "M2,7 Q18,6 35,6 T68,4" : "M2,21 L68,21"
  return (
    <svg width="100%" height="26" viewBox="0 0 70 26">
      <path d={path} stroke={cat.color} strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function ExpandedChart({ catKey }: { catKey: string }) {
  const cat = CATEGORIES[catKey]
  const W = 400,
    H = 120,
    pad = { t: 10, r: 10, b: 24, l: 44 }
  const iW = W - pad.l - pad.r,
    iH = H - pad.t - pad.b
  const xStep = iW / (AGES.length - 1)
  const pts = cat.data.map((v, i) => ({
    x: pad.l + i * xStep,
    y: pad.t + iH * (1 - v / cat.max),
  }))
  const pathD = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(" ")
  const fillD = pathD + ` L${pts[pts.length - 1].x},${pad.t + iH} L${pts[0].x},${pad.t + iH} Z`
  const yLabels = [0, Math.round(cat.max * 0.5), cat.max]
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      {yLabels.map((v) => {
        const y = pad.t + iH * (1 - v / cat.max)
        return (
          <g key={v}>
            <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="#D3D1C7" strokeWidth="0.5" />
            <text x={pad.l - 6} y={y + 4} fontSize="10" fill="#888780" textAnchor="end">
              {v >= 1000 ? `${v / 1000}K` : v}
            </text>
          </g>
        )
      })}
      {AGES.map(
        (a, i) =>
          i % 2 === 0 && (
            <text key={a} x={pad.l + i * xStep} y={H - 6} fontSize="10" fill="#888780" textAnchor="middle">
              {a}
            </text>
          ),
      )}
      <path d={fillD} fill={cat.color} fillOpacity="0.12" />
      <path d={pathD} fill="none" stroke={cat.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}