"use client"

import { useState, type CSSProperties } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { SUM_ASSURED_CATS } from "@/lib/insurance-data"
import { useInsurance, type Policy } from "@/lib/insurance-store"
import { Sidebar, Topbar } from "./ui"
import { AddPolicyModal } from "./add-policy-modal"

// Truncates text with ellipsis and shows a proper tooltip on hover
function TruncatedText({
  text,
  fontSize = 13,
  fontWeight = 400,
  color = "#2C2C2A",
}: {
  text: string
  fontSize?: number
  fontWeight?: number
  color?: string
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <div style={{ position: "relative", minWidth: 0 }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ fontSize, fontWeight, color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "default" }}
      >
        {text}
      </div>
      {hovered && (
        <div style={{
          position: "absolute",
          top: "calc(100% + 4px)",
          left: 0,
          background: "#2C2C2A",
          color: "#fff",
          fontSize: 11,
          padding: "4px 8px",
          borderRadius: 5,
          whiteSpace: "nowrap",
          zIndex: 100,
          pointerEvents: "none",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}>
          {text}
        </div>
      )}
    </div>
  )
}

const FILTERS = ["all", "active", "lapsed", "paidup", "proposal"] as const
type Filter = (typeof FILTERS)[number]

// Shared CSS grid template — header row and every data row use this same definition
// so columns are guaranteed to align perfectly.
// Premium Detail and Total Premium are kept as separate columns (a consolidated
// version was tried and reverted — too much crammed into one cell).
// Age/Term is rendered as a single line, so its column is slightly wider than before.
const GRID = "26px 260px 140px 120px 80px 160px 130px 196px 52px 32px"

// Abbreviations for the 8 coverage categories inside the widget
const CAT_SHORT: Record<string, string> = {
  "Death": "Death", "TPD": "TPD", "Disability income": "Dis.",
  "Early CI": "E.CI", "CI": "CI", "PA": "PA", "H&S": "H&S", "LTC": "LTC",
}

// Renders a currency string with the decimal portion at a smaller font size
function CurrencyValue({ value, size = 13, color = "#2C2C2A", struck = false }: {
  value: string; size?: number; color?: string; struck?: boolean
}) {
  const dot = value.lastIndexOf(".")
  const whole = dot === -1 ? value : value.slice(0, dot)
  const decimal = dot === -1 ? "" : value.slice(dot)
  return (
    <span style={{ fontWeight: 600, color, textDecoration: struck ? "line-through" : "none" }}>
      <span style={{ fontSize: size }}>{whole}</span>
      {decimal && <span style={{ fontSize: size * 0.75 }}>{decimal}</span>}
    </span>
  )
}

// Which sum assured categories are relevant per policy group
const GROUP_CATS: Record<string, string[]> = {
  "H&S":        ["H&S"],
  "Life":       ["Death", "TPD", "Disability income", "Early CI", "CI", "PA", "LTC"],
  "Investment": ["Death", "TPD"],
  "General":    ["PA", "H&S"],
}

// ─── Formatting helpers ─────────────────────────────────────────────────────

/** Strips non-numeric characters from an "SGD 1,234.56" style string. */
function parseSGD(v: string | undefined): number {
  if (!v) return 0
  const n = Number(v.replace(/[^0-9.-]/g, ""))
  return Number.isFinite(n) ? n : 0
}

function formatSGD(n: number): string {
  return `SGD ${Math.round(n).toLocaleString("en-SG")}`
}

/** Recurring premium normalized to an annual figure. Single/one-off premiums don't count as an annual obligation. */
function annualizedPremium(p: Policy): number {
  if (p.status === "lapsed") return 0
  const amt = parseSGD(p.details["Premium amount"])
  switch (p.details.Frequency) {
    case "Monthly": return amt * 12
    case "Quarterly": return amt * 4
    case "Half-Yearly": return amt * 2
    case "Single": return 0
    default: return amt // Yearly and anything else already annual
  }
}

/** Sum of every defined sum-assured value on a policy, across all categories. */
function totalSumAssured(p: Policy): number {
  return Object.values(p.sumAssured).reduce((sum: number, v) => sum + (typeof v === "number" ? v : 0), 0)
}

// The compact coverage status widget — horizontal micro-badges, one per active
// category, so pill sizing always shrinks to its own content instead of one
// wide container stretching label/value apart. Red is reserved for genuinely
// lapsed policies, not the owner/insured mismatch case (that's a neutral fact,
// not a warning, and was previously miscoloring active policies red).
function CoverageWidget({ sumAssured, lapsed, group }: {
  sumAssured: Record<string, number | undefined>; lapsed: boolean; group: string
}) {
  const cats = (GROUP_CATS[group] ?? SUM_ASSURED_CATS) as string[]
  const activeCats = cats.filter((cat) => sumAssured[cat] !== undefined)
  const [showTooltip, setShowTooltip] = useState(false)
  const MAX_VISIBLE = 3
  const visible = activeCats.slice(0, MAX_VISIBLE)
  const overflow = activeCats.slice(MAX_VISIBLE)

  function formatVal(val: number) {
    return val >= 1000000 ? `${Math.round(val / 1000000)}M` : val >= 1000 ? `${Math.round(val / 1000)}k` : val.toString()
  }

  const badgeStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "baseline",
    gap: 4,
    background: "#F8F8F6",
    border: "0.5px solid #E0DDD6",
    borderRadius: 20,
    padding: "2px 8px",
    whiteSpace: "nowrap",
  }

  if (activeCats.length === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#C8C5BC" }}>—</span>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
      {visible.map((cat) => {
        const val = sumAssured[cat]!
        return (
          <span key={cat} style={badgeStyle}>
            <span style={{ fontSize: 9, color: "#888780", fontWeight: 500 }}>{CAT_SHORT[cat] ?? cat}</span>
            <span style={{
              fontSize: 10, fontWeight: 600,
              color: lapsed ? "#A32D2D" : "#2C2C2A",
              textDecoration: lapsed ? "line-through" : "none",
            }}>
              {formatVal(val)}
            </span>
          </span>
        )
      })}
      {overflow.length > 0 && (
        <div
          style={{ position: "relative", display: "inline-flex" }}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <span style={{
            ...badgeStyle,
            background: "#EAF1FA",
            border: "0.5px solid #B9D3EC",
            color: "#185FA5",
            fontWeight: 600,
            cursor: "default",
            userSelect: "none",
          }}>
            <span style={{ fontSize: 9 }}>+{overflow.length} more</span>
          </span>
          {showTooltip && (
            <div style={{
              position: "absolute",
              bottom: "calc(100% + 6px)",
              left: 0,
              background: "#2C2C2A",
              borderRadius: 7,
              padding: "8px 10px",
              zIndex: 200,
              minWidth: 130,
              boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
              display: "flex",
              flexDirection: "column",
              gap: 4,
              pointerEvents: "none",
            }}>
              {overflow.map((cat) => {
                const val = sumAssured[cat]!
                return (
                  <div key={cat} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <span style={{ fontSize: 10, color: "#C8C5BC" }}>{CAT_SHORT[cat] ?? cat}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 600,
                      color: lapsed ? "#F09595" : "#fff",
                      textDecoration: lapsed ? "line-through" : "none",
                    }}>
                      {formatVal(val)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Status pill shown to the right of the coverage widget, not inside it
function StatusPillInline({ status }: { status: string }) {
  const lapsed = status === "lapsed"
  return (
    <span style={{
      fontSize: 9, fontWeight: 600, padding: "2px 7px", borderRadius: 20,
      background: lapsed ? "#FCEBEB" : "#EAF3DE",
      color: lapsed ? "#A32D2D" : "#3B6D11",
      whiteSpace: "nowrap",
      alignSelf: "center",
      flexShrink: 0,
    }}>
      {lapsed ? "LAPSED" : "ACTIVE"}
    </span>
  )
}

// Zero-value / paid-up premiums render dimmed so the eye naturally skips
// past them toward active premium obligations (still two separate columns —
// a consolidated single-cell version was tried and reverted as too busy).
function PremiumDetailCell({ p }: { p: Policy }) {
  const premiumDisplay = p.details["Premium amount original"] ?? p.details["Premium amount"]
  const isZero = p.details["Premium amount"] === "SGD 0.00"
  return (
    <div>
      <CurrencyValue value={premiumDisplay} size={13} color={isZero ? "#B4B2A9" : "#2C2C2A"} />
      <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>
        {p.details["Frequency"]} · {p.details["Payment mode"]}
      </div>
    </div>
  )
}

function TotalPremiumCell({ p, lapsed }: { p: Policy; lapsed: boolean }) {
  const totalDisplay = p.details["Premium total original"] ?? p.details["Premium total"]
  const totalSGD = p.details["Premium total original"] ? p.details["Premium total"] : undefined

  if (lapsed) {
    return (
      <div>
        <div style={{ fontSize: 13, color: "#A32D2D", fontWeight: 600 }}>SGD 0.00</div>
        <div style={{ fontSize: 10, color: "#B4B2A9", marginTop: 2 }}>Lapsed</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {p.details["Premium total original"] && (
          <span
            title={`Exchange rate: ${p.details["Exchange rate"]} · Locked in ${p.details["Rate date"]}`}
            style={{ width: 13, height: 13, borderRadius: "50%", border: "1px solid #B4B2A9", color: "#888780", fontSize: 8, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "help", flexShrink: 0 }}
          >
            i
          </span>
        )}
        <CurrencyValue value={totalDisplay} size={14} />
      </div>
      {totalSGD && (
        <div style={{ marginTop: 1 }}>
          <CurrencyValue value={totalSGD} size={10} color="#888780" />
        </div>
      )}
      <div style={{ fontSize: 10, color: "#B4B2A9", marginTop: 2 }}>Total paid</div>
    </div>
  )
}

export function PolicyList() {
  const router = useRouter()
  const { policies } = useInsurance()
  const [filter, setFilter] = useState<Filter>("all")
  const [expanded, setExpanded] = useState<number | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState("")
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())

  function toggleGroup(grp: string) {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      next.has(grp) ? next.delete(grp) : next.add(grp)
      return next
    })
  }

  const counts: Record<Filter, number> = {
    all: policies.length,
    active: policies.filter((p) => p.status === "active").length,
    lapsed: policies.filter((p) => p.status === "lapsed").length,
    paidup: 0,
    proposal: 0,
  }

  const visible = filter === "all" ? policies : policies.filter((p) => p.status === filter)

  const q = search.trim().toLowerCase()
  const searched = q
    ? visible.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.ref.toLowerCase().includes(q) ||
          p.insurer.toLowerCase().includes(q),
      )
    : visible

  const groups = [...new Set(searched.map((p) => p.group))]

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Summary">
          <button style={{ fontSize: 14, padding: "6px 14px", borderRadius: 7, border: "0.5px solid #B4B2A9", background: "#fff", color: "#2C2C2A", cursor: "pointer" }}>
            Report
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            style={{ fontSize: 14, padding: "6px 14px", borderRadius: 7, border: "none", background: "#185FA5", color: "#fff", cursor: "pointer" }}
          >
            + Add policy
          </button>
        </Topbar>

        {showAddModal && <AddPolicyModal onClose={() => setShowAddModal(false)} />}

        <div style={{ padding: "20px 26px", display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Filter tabs + search */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  fontSize: 14, padding: "6px 16px", borderRadius: 24,
                  border: filter === f ? "none" : "0.5px solid #D3D1C7",
                  background: filter === f ? "#185FA5" : "#F1EFE8",
                  color: filter === f ? "#fff" : "#5F5E5A",
                  cursor: "pointer", fontWeight: filter === f ? 500 : 400,
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)} <span style={{ fontSize: 12, opacity: 0.8 }}>{counts[f]}</span>
              </button>
            ))}
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search policies by name, number, or insurer..."
              style={{
                fontSize: 13,
                padding: "7px 14px",
                borderRadius: 24,
                border: "0.5px solid #D3D1C7",
                background: "#fff",
                color: "#2C2C2A",
                minWidth: 260,
                marginLeft: "auto",
                outline: "none",
              }}
            />
          </div>

          {groups.length === 0 && (
            <div style={{ padding: "40px 0", textAlign: "center", fontSize: 13, color: "#888780" }}>
              No policies match &ldquo;{search}&rdquo;.
            </div>
          )}

          {groups.map((grp) => {
            const groupPolicies = searched.filter((p) => p.group === grp)
            const totalAnnualPremium = groupPolicies.reduce((sum, p) => sum + annualizedPremium(p), 0)
            const totalCoverage = groupPolicies.reduce((sum, p) => sum + totalSumAssured(p), 0)
            const isCollapsed = collapsedGroups.has(grp)

            return (
              <div key={grp}>
                <button
                  onClick={() => toggleGroup(grp)}
                  style={{
                    all: "unset",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "baseline",
                    gap: 8,
                    width: "100%",
                    marginBottom: 6,
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{
                    fontSize: 10,
                    color: "#B4B2A9",
                    display: "inline-block",
                    transform: isCollapsed ? "rotate(-90deg)" : "none",
                    transition: "transform 0.15s",
                  }}>
                    ▼
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#888780", letterSpacing: "0.04em" }}>
                    {grp} Insurance ({groupPolicies.length})
                  </span>
                  <span style={{ fontSize: 12, color: "#B4B2A9" }}>
                    · Total premium: {formatSGD(totalAnnualPremium)}/yr
                    {totalCoverage > 0 && <> · Total coverage: {formatSGD(totalCoverage)}</>}
                  </span>
                </button>

                {!isCollapsed && (
                  <div style={{
                    background: "#fff",
                    border: "0.5px solid #D3D1C7",
                    borderRadius: 10,
                    overflow: "hidden",
                  }}>
                    {/* Global header row — labels live here once per group, never repeated per row */}
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: GRID,
                      gap: "0 12px",
                      padding: "8px 14px",
                      alignItems: "end",
                      borderBottom: "0.5px solid #E9E7E0",
                    }}>
                      <div />
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>POLICY INFO & HOLDER</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>OWNER / INSURED</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>EFFECTIVE / MATURITY</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>AGE / TERM</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>PREMIUM DETAIL</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>TOTAL PREMIUM</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>COVERAGE STATUS</div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>STATUS</div>
                      <div />
                    </div>

                    {/* Policy rows — thin dividers instead of individual card boxes */}
                    {groupPolicies.map((p, idx) => {
                      const isExp = expanded === p.id
                      const lapsed = p.status === "lapsed"
                      const struck = p.details.Owner !== p.details.Insured

                      return (
                        <div
                          key={p.id}
                          style={{
                            borderTop: idx === 0 ? "none" : "0.5px solid #E9E7E0",
                            borderLeft: lapsed ? "3px solid #F09595" : "3px solid transparent",
                          }}
                        >
                          {/* Collapsed row */}
                          <div
                            onClick={() => setExpanded(isExp ? null : p.id)}
                            style={{
                              display: "grid",
                              gridTemplateColumns: GRID,
                              gap: "0 12px",
                              padding: "9px 14px",
                              alignItems: "center",
                              cursor: "pointer",
                              background: isExp ? "#F1EFE8" : "#fff",
                            }}
                          >
                            {/* Insurer logo */}
                            <div style={{
                              width: 26, height: 26, borderRadius: 6,
                              background: "#F1EFE8", border: "0.5px solid #D3D1C7",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 8, fontWeight: 600, color: "#5F5E5A",
                              textAlign: "center", lineHeight: 1.15, flexShrink: 0,
                            }}>
                              {p.insurer}
                            </div>

                            {/* Col 1 — Policy info */}
                            <div style={{ minWidth: 0 }}>
                              <Link href={`/proposal?id=${p.id}`} style={{ textDecoration: "none" }}>
                                <TruncatedText text={p.name} fontSize={14} fontWeight={500} color="#185FA5" />
                              </Link>
                              <div style={{ fontSize: 12, marginTop: 1 }}>
                                <Link href={`/proposal?id=${p.id}`} style={{ textDecoration: "none" }}>
                                  <span style={{ color: "#185FA5", fontWeight: 600, fontSize: 13 }}>{p.ref}</span>
                                </Link>
                                <span style={{ color: "#B4B2A9" }}> · {p.type}</span>
                              </div>
                            </div>

                            {/* Col 2 — Owner / Insured */}
                            <div style={{ minWidth: 0 }}>
                              <Link href={`/client?name=${encodeURIComponent(p.details.Owner)}`} style={{ textDecoration: "none" }}>
                                <TruncatedText text={p.details.Owner} fontSize={12} color="#185FA5" />
                              </Link>
                              {struck && (
                                <div style={{ marginTop: 3, minWidth: 0 }}>
                                  <Link href={`/client?name=${encodeURIComponent(p.details.Insured)}`} style={{ textDecoration: "none" }}>
                                    <TruncatedText text={p.details.Insured} fontSize={13} fontWeight={700} color="#185FA5" />
                                  </Link>
                                </div>
                              )}
                            </div>

                            {/* Col 3 — Effective / Maturity */}
                            <div>
                              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                                <span style={{ fontSize: 9, color: "#B4B2A9", width: 26, flexShrink: 0 }}>Start</span>
                                <span style={{ fontSize: 13, fontWeight: 500, color: "#2C2C2A" }}>{p.details["Effective date"]}</span>
                              </div>
                              <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 2 }}>
                                <span style={{ fontSize: 9, color: "#B4B2A9", width: 26, flexShrink: 0 }}>Ends</span>
                                <span style={{ fontSize: 11, color: lapsed ? "#A32D2D" : "#888780" }}>
                                  {lapsed ? p.details["Expired"] : p.details["Maturity date"]}
                                </span>
                              </div>
                            </div>

                            {/* Col 4 — Age / Term */}
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 500, color: "#2C2C2A" }}>{p.details["Entry age"]}</div>
                              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>{p.details["Term"]}</div>
                            </div>

                            {/* Col 5 — Premium detail */}
                            <PremiumDetailCell p={p} />

                            {/* Col 6 — Total premium */}
                            <TotalPremiumCell p={p} lapsed={lapsed} />

                            {/* Col 6 — Coverage status widget */}
                            <CoverageWidget sumAssured={p.sumAssured as Record<string, number | undefined>} lapsed={lapsed} group={p.group} />
                            <StatusPillInline status={p.status} />

                            {/* Chevron */}
                            <span style={{
                              fontSize: 14, color: "#888780", textAlign: "center",
                              transform: isExp ? "rotate(180deg)" : "none",
                              display: "inline-block", transition: "transform 0.2s",
                            }}>⌄</span>
                          </div>

                          {/* Expanded detail */}
                          {isExp && (
                            <div>
                              <div style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                                gap: 12,
                                padding: "14px 18px",
                                background: "#F1EFE8",
                                borderTop: "0.5px solid #D3D1C7",
                              }}>
                                {Object.entries(p.details)
                                  .filter(([k, v]) =>
                                    v !== undefined &&
                                    !["Owner", "Insured", "Effective date", "Maturity date", "Expired",
                                      "Entry age", "Term", "Premium amount", "Premium amount original",
                                      "Frequency", "Payment mode", "Premium total",
                                      "Premium total original", "Exchange rate", "Rate date"].includes(k)
                                  )
                                  .map(([k, v]) => (
                                    <div key={k}>
                                      <div style={{ fontSize: 11, color: "#888780", marginBottom: 2 }}>{k}</div>
                                      <div style={{
                                        fontSize: 13, fontWeight: 500,
                                        color: v && (v.includes("Follow") || v.includes("Oct 2021")) ? "#A32D2D" : "#2C2C2A",
                                      }}>{v}</div>
                                    </div>
                                  ))}
                              </div>
                              <div style={{ padding: "10px 18px", display: "flex", gap: 12, background: "#F1EFE8", borderTop: "0.5px solid #D3D1C7" }}>
                                {!lapsed && (
                                  <>
                                    <button style={{ fontSize: 14, color: "#185FA5", background: "none", border: "none", cursor: "pointer" }}>✎ Edit</button>
                                    <button style={{ fontSize: 14, color: "#185FA5", background: "none", border: "none", cursor: "pointer" }}>⎘ View policy</button>
                                  </>
                                )}
                                {lapsed && (
                                  <button
                                    onClick={() => router.push("/renewable")}
                                    style={{ fontSize: 14, color: "#fff", background: "#A32D2D", border: "none", cursor: "pointer", padding: "5px 12px", borderRadius: 6 }}
                                  >
                                    Schedule follow-up
                                  </button>
                                )}
                                <button style={{ fontSize: 14, color: "#A32D2D", background: "none", border: "none", cursor: "pointer", marginLeft: "auto" }}>
                                  🗑 Remove
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}