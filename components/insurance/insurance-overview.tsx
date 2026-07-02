"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CATEGORIES, CLIENT, COVERAGE_BARS, SHORT_LABELS } from "@/lib/insurance-data"
import { useInsurance } from "@/lib/insurance-store"
import { Card, ExpandedChart, IconBtn, Pill, Sidebar, Topbar } from "./ui"

const STATUS_COLOR: Record<string, { text: string; track: string }> = {
  covered: { text: "#3B6D11", track: "#3B6D11" },
  under: { text: "#854F0B", track: "#854F0B" },
  none: { text: "#A32D2D", track: "#A32D2D" },
}

const STATUS_WORD: Record<string, string> = {
  covered: "Covered",
  under: "Under",
  none: "None",
}

// ─── Needs-attention queue — now derived from real data ────────────────────
// Two kinds of action item, both computed rather than hardcoded:
//   1. One "Lapsed policy" item per actually-lapsed policy in the store.
//   2. One "No X coverage" item per gap category where total sum assured
//      across all policies is zero. The recommended ranges themselves are
//      advisory business numbers, not something derivable from policy data,
//      so those stay as fixed reference text — same as before.
type SumKey = "CI" | "Disability income" | "LTC" | "PA"

const GAP_CHECKS: { key: SumKey; id: string; title: string; rec: string }[] = [
  { key: "CI", id: "ci", title: "No critical illness coverage", rec: "Recommended: SGD 300,000–500,000" },
  { key: "Disability income", id: "dis", title: "No disability income coverage", rec: "Recommended: SGD 3,000–5,000/month" },
  { key: "LTC", id: "ltc", title: "No long term care coverage", rec: "Recommended: SGD 2,000–4,000/month" },
  { key: "PA", id: "pa", title: "No personal accident coverage", rec: "Recommended: SGD 100,000–200,000" },
]

type ActionItem = {
  id: string
  urgent: boolean
  title: string
  sub: string
  cta: string
  route: string
}

export function InsuranceOverview() {
  const router = useRouter()
  const { policies } = useInsurance()
  const [bannerVisible, setBannerVisible] = useState(true) // session-only: resets on reload, no localStorage
  const [showAllActions, setShowAllActions] = useState(false)
  const [activeKey, setActiveKey] = useState<string | null>(null)

  const lapsedPolicies = policies.filter((p) => p.status === "lapsed")

  function totalSumAssured(key: SumKey): number {
    return policies.reduce((sum, p) => sum + (p.sumAssured[key] ?? 0), 0)
  }

  const lapsedActions: ActionItem[] = lapsedPolicies.map((p) => ({
    id: `lapsed-${p.id}`,
    urgent: true,
    title: "Lapsed policy",
    sub: `${p.name} · expired ${p.details.Expired ?? p.maturity}`,
    cta: "Follow up",
    route: "/renewable",
  }))

  const gapActions: ActionItem[] = GAP_CHECKS.filter((g) => totalSumAssured(g.key) === 0).map((g) => ({
    id: g.id,
    urgent: false,
    title: g.title,
    sub: g.rec,
    cta: "Propose",
    route: "/proposal",
  }))

  const actionQueue: ActionItem[] = [...lapsedActions, ...gapActions]
  const visibleActions = showAllActions ? actionQueue : actionQueue.slice(0, 3)

  // Category-lacking count for the gauge blurb — derived from the existing
  // CATEGORIES data structure (not a hardcoded "5 of 8" string), though the
  // per-category statuses inside CATEGORIES, and the 13/100 score itself,
  // are still static mock values. There's no defined scoring formula in the
  // codebase yet — that's the open question Paul flagged early on ("what
  // rule triggers the flag?") and it's still open.
  const categoryKeys = Object.keys(CATEGORIES)
  const lackingCount = Object.values(CATEGORIES).filter((c) => c.status === "lacking").length

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb={CLIENT.name}>
          <button
            onClick={() => router.push("/summary")}
            style={{
              background: "#185FA5",
              color: "#fff",
              border: "none",
              fontSize: 13,
              padding: "0 14px",
              height: 32,
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            + Add policy
          </button>
          <div style={{ display: "flex", gap: 6, paddingLeft: 14, borderLeft: "0.5px solid #D3D1C7" }}>
            <IconBtn icon="heart" title="Family" />
            <IconBtn icon="print" title="Print" onClick={() => window.print()} />
            <IconBtn icon="upload" title="Import insurance" />
            <IconBtn icon="share" title="Share" />
            <IconBtn icon="bell" title="Notifications" badge={2} />
          </div>
        </Topbar>

        <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          {bannerVisible && lapsedPolicies.length > 0 && (
            <div
              style={{
                background: "#FCEBEB",
                border: "0.5px solid #F09595",
                borderRadius: 8,
                padding: "11px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "#A32D2D", fontSize: 17, flexShrink: 0 }}>⚠</span>
                <span style={{ fontSize: 13, color: "#791F1F", lineHeight: 1.4 }}>
                  <strong>{lapsedPolicies.length > 1 ? "Lapsed policies —" : "Lapsed policy —"}</strong>{" "}
                  {lapsedPolicies.length === 1
                    ? `${lapsedPolicies[0].name} (#${lapsedPolicies[0].ref}) expired ${lapsedPolicies[0].details.Expired ?? lapsedPolicies[0].maturity}.`
                    : `${lapsedPolicies.length} policies have expired.`}{" "}
                  This client may have a coverage gap as a result.
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <button
                  onClick={() => router.push("/renewable")}
                  style={{
                    fontSize: 12,
                    padding: "5px 12px",
                    borderRadius: 6,
                    border: "0.5px solid #F09595",
                    background: "#fff",
                    color: "#A32D2D",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                >
                  Schedule follow-up
                </button>
                <button
                  onClick={() => setBannerVisible(false)}
                  aria-label="Dismiss for this session"
                  title="Dismisses for this session only"
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", fontSize: 16 }}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 14 }}>
            <Card>
              <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 2 }}>Coverage health</div>
              <div style={{ fontSize: 12, color: "#5F5E5A", marginBottom: 10 }}>Overall protection score</div>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                {/* Modern radial arc gauge — amCharts Radial Bar Chart equivalent
                    Semi-circle from 180° to 0°. 13% filled = 23.4° from the left.
                    Track: M10,65 A55,55 0 0,1 120,65
                    13% fill ends at angle 180° - (0.13 × 180°) = 156.6° from positive x-axis */}
                <svg width="130" height="72" viewBox="0 0 130 72" role="img" aria-label="Coverage health score: 13 out of 100, rated Lacking">
                  <defs>
                    <linearGradient id="gauge-fill" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#E05252" />
                      <stop offset="100%" stopColor="#F09595" />
                    </linearGradient>
                  </defs>
                  {/* Gray background track */}
                  <path d="M10,65 A55,55 0 0,1 120,65" fill="none" stroke="#E8E6E0" strokeWidth="13" strokeLinecap="round" />
                  {/* Filled arc — 13% of 180° ≈ 23.4°
                      End point at angle 180°-23.4° = 156.6°
                      x = 65 + 55×cos(156.6°) = 65 - 50.5 = 14.5
                      y = 65 - 55×sin(156.6°) = 65 - 21.8 = 43.2 */}
                  <path d="M10,65 A55,55 0 0,1 14.5,43.2" fill="none" stroke="url(#gauge-fill)" strokeWidth="13" strokeLinecap="round" />
                  {/* Score text centered */}
                  <text x="65" y="52" textAnchor="middle" fontSize="20" fontWeight="700" fill="#A32D2D">13</text>
                  <text x="65" y="64" textAnchor="middle" fontSize="9" fill="#888780">out of 100</text>
                </svg>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 36, fontWeight: 500, color: "#A32D2D", lineHeight: 1 }}>
                      13<span style={{ fontSize: 14, color: "#888780", fontWeight: 400 }}>/100</span>
                    </span>
                    <Pill status="none" label="Lacking" />
                  </div>
                  <div style={{ fontSize: 12, color: "#5F5E5A" }}>
                    {CLIENT.name} is significantly underinsured across {lackingCount} of {categoryKeys.length} categories.
                    Full breakdown in Coverage summary below.
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 2 }}>Needs attention</div>
              <div style={{ fontSize: 12, color: "#5F5E5A", marginBottom: 14 }}>
                <span style={{ fontSize: 36, fontWeight: 500, color: "#854F0B", lineHeight: 1, marginRight: 6 }}>
                  {actionQueue.length}
                </span>
                <span style={{ fontSize: 13, color: "#5F5E5A" }}>open items</span>
              </div>
              {actionQueue.length === 0 ? (
                <div style={{ fontSize: 12, color: "#888780", padding: "10px 0" }}>Nothing needs attention right now.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  {visibleActions.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        background: "#F1EFE8",
                        borderRadius: 8,
                        border: `0.5px solid ${a.urgent ? "#F09595" : "#D3D1C7"}`,
                      }}
                    >
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 7,
                          background: a.urgent ? "#FCEBEB" : "#FAEEDA",
                          color: a.urgent ? "#A32D2D" : "#854F0B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 15,
                          flexShrink: 0,
                        }}
                      >
                        {a.urgent ? "!" : "⊘"}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{a.title}</div>
                        <div style={{ fontSize: 12, color: "#5F5E5A", marginTop: 1 }}>{a.sub}</div>
                      </div>
                      <button
                        onClick={() => router.push(a.route)}
                        style={{
                          fontSize: 12,
                          padding: "5px 11px",
                          borderRadius: 6,
                          border: "0.5px solid #B4B2A9",
                          background: "#fff",
                          color: "#2C2C2A",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                          fontWeight: 500,
                        }}
                      >
                        {a.cta}
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {!showAllActions && actionQueue.length > 3 && (
                <button
                  onClick={() => setShowAllActions(true)}
                  style={{ marginTop: 10, fontSize: 12, color: "#185FA5", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                >
                  See {actionQueue.length - 3} more →
                </button>
              )}
            </Card>
          </div>

          <Card>
            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 2 }}>Coverage summary</div>
            <div style={{ fontSize: 12, color: "#5F5E5A", marginBottom: 14 }}>
              Current coverage vs. recommended for age 52
            </div>
            <div style={{ display: "flex", gap: 16, marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#5F5E5A" }}>
                <div style={{ width: 14, height: 11, borderRadius: 2, background: "#3B6D11" }} />
                Covered
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#5F5E5A" }}>
                <div style={{ width: 14, height: 11, borderRadius: 2, background: "#854F0B" }} />
                Underinsured
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#5F5E5A" }}>
                <div style={{ width: 14, height: 11, borderRadius: 2, background: "#A32D2D" }} />
                Not covered
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#5F5E5A" }}>
                <div style={{ width: 2, height: 14, background: "#5F5E5A" }} />
                Recommended level
              </div>
            </div>
            {COVERAGE_BARS.map((b) => {
              const sc = STATUS_COLOR[b.status]
              const isNone = b.status === "none"
              return (
                <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
                  <div style={{ width: 118, fontSize: 12, color: "#5F5E5A", textAlign: "right", flexShrink: 0 }}>
                    {b.label}
                  </div>
                  <div style={{
                    flex: 1,
                    background: isNone ? "#FDEAEA" : "#EAE8E2",
                    borderRadius: 99,
                    height: 12,
                    position: "relative",
                  }}>
                    {!isNone && (
                      <div style={{ width: `${b.pct}%`, height: "100%", background: sc.track, borderRadius: 99 }} />
                    )}
                    {/* Prominent recommended level marker — extends above and below the track */}
                    <div style={{
                      position: "absolute",
                      top: -4,
                      left: `${b.rec}%`,
                      width: 3,
                      height: 20,
                      background: "#3A3A38",
                      borderRadius: 2,
                      transform: "translateX(-50%)",
                      boxShadow: "0 0 0 1px rgba(255,255,255,0.4)",
                    }} />
                  </div>
                  <div style={{ width: 96, fontSize: 11, fontWeight: 500, color: sc.text, flexShrink: 0 }}>
                    {isNone ? "None" : `${b.amount} · ${STATUS_WORD[b.status]}`}
                  </div>
                </div>
              )
            })}
          </Card>

          <Card>
            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 2 }}>Coverage timelines</div>
            <div style={{ fontSize: 12, color: "#5F5E5A", marginBottom: 14 }}>Tap a category to view its projection</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
              {Object.keys(CATEGORIES).map((key) => {
                const cat = CATEGORIES[key]
                const isOptimal = cat.status === "optimal"
                const isActive = activeKey === key
                const color = isOptimal ? "#3B6D11" : "#A32D2D"
                const fillColor = isOptimal ? "#3B6D11" : "#E05252"
                const bgColor = isOptimal ? "#EAF3DE" : "#FCEBEB"
                const borderColor = isActive ? "#185FA5" : "transparent"

                // Each category gets a unique curve — positioned in lower half so gradient fill shows clearly
                const curves: Record<string, string> = {
                  death:    "M0,20 C15,18 30,14 45,16 C60,18 75,22 90,28",
                  tpd:      "M0,22 C20,18 40,16 55,18 C70,20 82,24 90,30",
                  dis:      "M0,30 C25,32 50,34 70,36 C80,37 87,38 90,39",
                  eci:      "M0,32 C30,33 60,35 80,37 C86,38 89,38 90,39",
                  ci:       "M0,28 C20,26 40,24 60,26 C75,28 85,31 90,34",
                  pa:       "M0,34 C35,34 65,36 90,38",
                  hs:       "M0,12 C20,10 40,8 60,9 C75,10 85,11 90,13",
                  ltc:      "M0,25 C25,28 50,32 70,36 C82,38 88,39 90,40",
                }
                const gradId = `grad-${key}`
                const linePath = curves[key] ?? curves.death
                // Close the path for the filled area — go to bottom-right, bottom-left, back to start
                const fillPath = `${linePath} L90,44 L0,44 Z`

                return (
                  <div
                    key={key}
                    onClick={() => setActiveKey(isActive ? null : key)}
                    style={{
                      borderRadius: 10,
                      padding: "10px 10px 6px",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      background: bgColor,
                      border: `0.5px solid ${borderColor}`,
                      overflow: "hidden",
                    }}
                  >
                    {/* Micro area chart */}
                    <svg width="100%" height="50" viewBox="0 0 90 44" preserveAspectRatio="none" aria-hidden="true">
                      <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={fillColor} stopOpacity={isOptimal ? "0.35" : "0.22"} />
                          <stop offset="100%" stopColor={fillColor} stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      {/* Gradient fill under the curve */}
                      <path d={fillPath} fill={`url(#${gradId})`} />
                      {/* The curve line itself */}
                      <path d={linePath} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div style={{ fontSize: 11, fontWeight: 500, textAlign: "center", color }}>
                      {SHORT_LABELS[key]}
                    </div>
                  </div>
                )
              })}
            </div>
            {activeKey && (
              <div style={{ marginTop: 12, background: "#F1EFE8", border: "0.5px solid #D3D1C7", borderRadius: 8, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
                    {CATEGORIES[activeKey].label}
                    <Pill
                      status={CATEGORIES[activeKey].status}
                      label={CATEGORIES[activeKey].status === "optimal" ? "Optimal" : "Lacking"}
                    />
                  </div>
                  <button
                    onClick={() => setActiveKey(null)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#888780", fontSize: 14 }}
                  >
                    ✕
                  </button>
                </div>
                <ExpandedChart catKey={activeKey} />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}