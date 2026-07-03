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
// Columns from Effective/Maturity onward were widened ~15% to close leftover
// white space on the right edge of the table on wider screens.
// Fixed icon and chevron columns stay fixed (they're small, fixed-size UI
// elements, not content). Everything else uses minmax(floor, weight) so the
// table actually resizes with the viewport instead of being tuned for one
// screen width — the earlier fix for the wide-screen gap was a one-off
// pixel patch, not a real responsive fix. Columns won't shrink below their
// floor; if the sum of floors exceeds the viewport, the table's own
// container scrolls horizontally (sidebar stays fixed) rather than crushing
// text — the standard, acceptable fallback for a dense data table.
const GRID = "26px minmax(200px,1.8fr) minmax(120px,1fr) minmax(120px,1fr) minmax(80px,0.6fr) minmax(120px,1fr) minmax(110px,1fr) minmax(180px,2fr) 60px 32px"

const filterSelectStyle: CSSProperties = {
  fontSize: 13,
  padding: "6px 12px",
  borderRadius: 20,
  border: "0.5px solid #D3D1C7",
  background: "#fff",
  color: "#5F5E5A",
  cursor: "pointer",
  outline: "none",
}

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

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Parses the app's "D MMM YYYY" date format, used for sorting by policy Effective date. */
function parsePolicyDate(dateStr: string | undefined): Date | null {
  if (!dateStr) return null
  const m = dateStr.match(/^(\d{1,2}) (\w{3}) (\d{4})$/)
  if (!m) return null
  const month = MONTHS.indexOf(m[2])
  if (month === -1) return null
  return new Date(Number(m[3]), month, Number(m[1]))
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
// Every active category renders as its own badge — no overflow cap. That cap
// used to hide extras behind a "+X more" hover tooltip, which worked when the
// expanded row existed as a fallback place to see everything; now that rows
// don't expand, hiding coverage behind a hover isn't acceptable.
// Checks all 8 sum-assured categories regardless of the policy's group —
// there used to be a GROUP_CATS lookup restricting which categories were even
// checked per group (e.g. "H&S" group policies only ever checked the H&S
// category), which silently hid real coverage data whenever a policy had
// sum assured values outside its group's whitelist. Removed that restriction.
function CoverageWidget({ sumAssured, lapsed }: {
  sumAssured: Record<string, number | undefined>; lapsed: boolean
}) {
  const activeCats = (SUM_ASSURED_CATS as readonly string[]).filter((cat) => sumAssured[cat] !== undefined)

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
    padding: "3px 9px",
    whiteSpace: "nowrap",
  }

  if (activeCats.length === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", alignSelf: "center" }}>
        <span style={{ fontSize: 11, color: "#C8C5BC" }}>—</span>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", alignSelf: "center" }}>
      {activeCats.map((cat) => {
        const val = sumAssured[cat]!
        return (
          <span key={cat} style={badgeStyle}>
            <span style={{ fontSize: 11, color: "#888780", fontWeight: 500 }}>{CAT_SHORT[cat] ?? cat}</span>
            <span style={{
              fontSize: 12, fontWeight: 600,
              color: lapsed ? "#A32D2D" : "#2C2C2A",
              textDecoration: lapsed ? "line-through" : "none",
            }}>
              {formatVal(val)}
            </span>
          </span>
        )
      })}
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
  const { policies, removePolicy } = useInsurance()
  const [filter, setFilter] = useState<Filter>("all")
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState("")
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const [memberFilter, setMemberFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"policy-oldest" | "policy-newest">("policy-newest")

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

  // Household members are derived from Owner + Insured across ALL policies
  // (not the currently-filtered set), so the dropdown options stay stable
  // regardless of what other filters are active.
  const householdMembers = [...new Set(policies.flatMap((p) => [p.details.Owner, p.details.Insured]))].sort()

  function hasRiders(p: Policy): boolean {
    return (p.riders?.length ?? 0) > 0
  }

  let filtered = searched
  if (memberFilter !== "all") {
    filtered = filtered.filter((p) => p.details.Owner === memberFilter || p.details.Insured === memberFilter)
  }

  filtered = [...filtered].sort((a, b) => {
    const da = parsePolicyDate(a.details["Effective date"])?.getTime() ?? 0
    const db = parsePolicyDate(b.details["Effective date"])?.getTime() ?? 0
    const diff = da - db
    return sortBy === "policy-oldest" ? diff : -diff
  })

  const groups = [...new Set(filtered.map((p) => p.group))]

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0, background: "#F1EFE8", overflow: "auto" }}>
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

          {/* Household member filter + sort controls */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)} style={filterSelectStyle}>
              <option value="all">All household members</option>
              {householdMembers.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} style={filterSelectStyle}>
              <option value="policy-newest">Sort: policy date, newest first</option>
              <option value="policy-oldest">Sort: policy date, oldest first</option>
            </select>
          </div>

          {groups.length === 0 && (
            <div style={{ padding: "40px 0", textAlign: "center", fontSize: 13, color: "#888780" }}>
              No policies match the current filters.
            </div>
          )}

          {groups.map((grp) => {
            const groupPolicies = filtered.filter((p) => p.group === grp)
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
                    overflowX: "auto",
                    overflowY: "hidden",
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
                      const lapsed = p.status === "lapsed"
                      const struck = p.details.Owner !== p.details.Insured
                      const menuOpen = openMenuId === p.id

                      return (
                        <div
                          key={p.id}
                          style={{
                            borderTop: idx === 0 ? "none" : "0.5px solid #E9E7E0",
                            borderLeft: lapsed ? "3px solid #F09595" : "3px solid transparent",
                          }}
                        >
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: GRID,
                              gap: "0 12px",
                              padding: "9px 14px",
                              alignItems: "start",
                              background: "#fff",
                            }}
                          >
                            {/* Insurer logo — small fixed icon, stays centered even though the row is now top-aligned */}
                            <div style={{
                              width: 26, height: 26, borderRadius: 6,
                              background: "#F1EFE8", border: "0.5px solid #D3D1C7",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 8, fontWeight: 600, color: "#5F5E5A",
                              textAlign: "center", lineHeight: 1.15, flexShrink: 0,
                              alignSelf: "center",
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
                                {hasRiders(p) && (
                                  <span style={{ color: "#888780" }}> · {p.riders!.length} rider{p.riders!.length > 1 ? "s" : ""}</span>
                                )}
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
                            <CoverageWidget sumAssured={p.sumAssured as Record<string, number | undefined>} lapsed={lapsed} />
                            <StatusPillInline status={p.status} />

                            {/* Chevron — now a menu trigger (Edit / Delete), not a row expander */}
                            <div style={{ position: "relative", display: "flex", justifyContent: "center", alignSelf: "center" }}>
                              <button
                                onClick={() => setOpenMenuId(menuOpen ? null : p.id)}
                                aria-label="Row actions"
                                style={{
                                  background: "none", border: "none", cursor: "pointer",
                                  fontSize: 14, color: "#888780", padding: 4,
                                  transform: menuOpen ? "rotate(180deg)" : "none",
                                  transition: "transform 0.2s",
                                }}
                              >
                                ⌄
                              </button>
                              {menuOpen && (
                                <>
                                  <div onClick={() => setOpenMenuId(null)} style={{ position: "fixed", inset: 0, zIndex: 150 }} />
                                  <div style={{
                                    position: "absolute", top: "100%", right: 0, marginTop: 4,
                                    background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 8,
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.12)", zIndex: 151,
                                    minWidth: 120, overflow: "hidden",
                                  }}>
                                    <button
                                      onClick={() => { router.push(`/proposal?id=${p.id}`); setOpenMenuId(null) }}
                                      style={{ display: "block", width: "100%", textAlign: "left", fontSize: 13, padding: "9px 14px", border: "none", background: "none", cursor: "pointer", color: "#2C2C2A" }}
                                    >
                                      ✎ Edit
                                    </button>
                                    <button
                                      onClick={() => { removePolicy(p.id); setOpenMenuId(null) }}
                                      style={{ display: "block", width: "100%", textAlign: "left", fontSize: 13, padding: "9px 14px", border: "none", borderTop: "0.5px solid #F1EFE8", background: "none", cursor: "pointer", color: "#A32D2D" }}
                                    >
                                      🗑 Delete
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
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