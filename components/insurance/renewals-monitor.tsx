"use client"

import { BtnSm, Card, Pill, Sidebar, Topbar } from "./ui"
import { useInsurance, type Policy } from "@/lib/insurance-store"

// ─── Date helpers ───────────────────────────────────────────────────────────
// Maturity/renewal dates are stored as "15 Oct 2028" strings. We parse them
// ourselves (rather than `new Date(str)`) so behaviour doesn't depend on the
// host JS engine's date-string parsing quirks.

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
}

function parseDate(d: string): Date | null {
  const m = d.match(/^(\d{1,2}) (\w{3}) (\d{4})$/)
  if (!m) return null
  const month = MONTHS[m[2]]
  if (month === undefined) return null
  return new Date(Number(m[3]), month, Number(m[1]))
}

/** Whole days between today and the given maturity date. Negative = past. */
function daysUntil(dateStr: string): number | null {
  const target = parseDate(dateStr)
  if (!target) return null
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target.getTime() - today.getTime()) / 86_400_000)
}

// ─── Urgency tiers ──────────────────────────────────────────────────────────
// Reuses the same status keys as the shared Pill component (see C in
// insurance-data.ts) so no new color tokens are introduced.
//   <= 0 days   : lapsed        (red)
//   1–30 days   : urgent        (red)
//   31–90 days  : approaching   (amber)
//   > 90 days   : safe          (green)

type Urgency = { pillStatus: string; barColor: string; textColor: string }

function urgencyFor(days: number): Urgency {
  if (days <= 0) return { pillStatus: "lapsed", barColor: "#E24B4A", textColor: "#A32D2D" }
  if (days <= 30) return { pillStatus: "none", barColor: "#E24B4A", textColor: "#A32D2D" }
  if (days <= 90) return { pillStatus: "under", barColor: "#FAC775", textColor: "#854F0B" }
  return { pillStatus: "covered", barColor: "#639922", textColor: "#3B6D11" }
}

/** % of a 365-day renewal cycle elapsed. Clamped so far-future dates don't overflow the bar. */
function barPercent(days: number): number {
  if (days <= 0) return 100
  const pct = ((365 - days) / 365) * 100
  return Math.min(100, Math.max(0, pct))
}

function formatRenewalDate(dateStr: string): string {
  return dateStr
}

/** "SGD 0.00 / Yearly", or "(Paid-up)" for single-premium policies already settled. */
function premiumLine(p: Policy): string {
  const freq = p.details.Frequency
  const amt = p.details["Premium amount"]
  if (freq === "Single") {
    return amt === "SGD 0.00" ? "(Paid-up)" : `${amt} (Single)`
  }
  return `${amt} / ${freq}`
}

function InsuredTag({ name }: { name: string }) {
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 500,
        padding: "2px 8px",
        borderRadius: 20,
        background: "#F1EFE8",
        border: "0.5px solid #D3D1C7",
        color: "#5F5E5A",
        whiteSpace: "nowrap",
      }}
    >
      Insured: {name}
    </span>
  )
}

function ProviderBadge({ insurer, tone }: { insurer: string; tone: "danger" | "neutral" }) {
  const bg = tone === "danger" ? "#FCEBEB" : "#F1EFE8"
  const color = tone === "danger" ? "#A32D2D" : "#5F5E5A"
  const border = tone === "danger" ? undefined : "0.5px solid #D3D1C7"
  return (
    <div
      style={{
        width: 36,
        height: 36,
        borderRadius: 8,
        background: bg,
        color,
        border,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 10,
        fontWeight: 500,
        flexShrink: 0,
      }}
    >
      {insurer}
    </div>
  )
}

function LapsedCard({ policy, days }: { policy: Policy; days: number }) {
  const u = urgencyFor(days)
  return (
    <div
      style={{
        background: "#FCEBEB22",
        border: "0.5px solid #F09595",
        borderRadius: 10,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <ProviderBadge insurer={policy.insurer} tone="danger" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{policy.name}</div>
          <div style={{ fontSize: 11, color: "#888780" }}>
            Policy #{policy.ref} · {policy.type} · {premiumLine(policy)}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 1 }}>
            <InsuredTag name={policy.details.Insured} />
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#A32D2D" }}>{formatRenewalDate(policy.maturity)}</div>
          <div style={{ fontSize: 11, color: "#888780" }}>Renewal date (lapsed)</div>
        </div>
        <Pill status={u.pillStatus} label="Lapsed" />
      </div>
      <div>
        <div style={{ background: "#F1EFE8", borderRadius: 4, height: 8, overflow: "hidden" }}>
          <div style={{ width: "100%", height: "100%", background: u.barColor, borderRadius: 4 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <span style={{ fontSize: 10, color: u.textColor }}>Expired {Math.abs(days).toLocaleString()} days ago</span>
          <span style={{ fontSize: 10, color: u.textColor }}>0 days remaining</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          style={{
            fontSize: 11,
            padding: "5px 12px",
            borderRadius: 6,
            border: "none",
            background: "#185FA5",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Schedule follow-up
        </button>
        <button
          style={{
            fontSize: 11,
            padding: "5px 12px",
            borderRadius: 6,
            border: "0.5px solid #B4B2A9",
            background: "#fff",
            color: "#2C2C2A",
            cursor: "pointer",
          }}
        >
          Add to To Do
        </button>
        <button
          style={{
            fontSize: 11,
            padding: "5px 12px",
            borderRadius: 6,
            border: "0.5px solid #F09595",
            background: "none",
            color: "#A32D2D",
            cursor: "pointer",
            marginLeft: "auto",
          }}
        >
          Remove policy
        </button>
      </div>
    </div>
  )
}

function UpcomingCard({ policy, days }: { policy: Policy; days: number }) {
  const u = urgencyFor(days)
  const pct = barPercent(days)
  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #D3D1C7",
        borderRadius: 10,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <ProviderBadge insurer={policy.insurer} tone="neutral" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{policy.name}</div>
          <div style={{ fontSize: 11, color: "#888780" }}>
            Policy #{policy.ref} · {policy.type} · {premiumLine(policy)}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 1 }}>
            <InsuredTag name={policy.details.Insured} />
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{formatRenewalDate(policy.maturity)}</div>
          <div style={{ fontSize: 11, color: "#888780" }}>Next renewal date</div>
        </div>
        <Pill status={u.pillStatus} label={`${days.toLocaleString()} days`} />
      </div>
      <div>
        <div style={{ background: "#F1EFE8", borderRadius: 4, height: 8, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: u.barColor, borderRadius: 4 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <span style={{ fontSize: 10, color: "#888780" }}>Today</span>
          <span style={{ fontSize: 10, color: u.textColor }}>{days.toLocaleString()} days remaining</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {["🔔 Set reminder", "Add to To Do", "↻ Mark renewed"].map((t) => (
          <button
            key={t}
            style={{
              fontSize: 11,
              padding: "5px 12px",
              borderRadius: 6,
              border: "0.5px solid #B4B2A9",
              background: "#fff",
              color: "#2C2C2A",
              cursor: "pointer",
            }}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 500, color: "#888780", letterSpacing: "0.04em", marginBottom: 8 }}>
      {children}
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #D3D1C7",
        borderRadius: 10,
        padding: 18,
        textAlign: "center",
        fontSize: 12,
        color: "#888780",
      }}
    >
      {text}
    </div>
  )
}

export function RenewalsMonitor() {
  const { policies } = useInsurance()

  // Only policies with a renewable term belong on this screen.
  const renewable = policies.filter((p) => p.type === "Renewable")

  // Attach computed days-until-renewal, dropping anything whose maturity
  // string we can't parse (defensive — shouldn't happen with well-formed data).
  const withDays = renewable
    .map((p) => ({ policy: p, days: daysUntil(p.maturity) }))
    .filter((x): x is { policy: Policy; days: number } => x.days !== null)

  const lapsedItems = withDays.filter((x) => x.days <= 0).sort((a, b) => a.days - b.days)
  const upcomingItems = withDays.filter((x) => x.days > 0).sort((a, b) => a.days - b.days)

  const due90 = upcomingItems.filter((x) => x.days <= 90).length
  const due180 = upcomingItems.filter((x) => x.days > 90 && x.days <= 180).length
  const later = upcomingItems.filter((x) => x.days > 180).length

  const kpis = [
    { n: lapsedItems.length, c: "#A32D2D", l: "Lapsed — action needed" },
    { n: due90, c: "#854F0B", l: "Due within 90 days" },
    { n: due180, c: "#854F0B", l: "Due within 180 days" },
    { n: later, c: "#3B6D11", l: "Renewing later" },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Renewable insurance">
          <BtnSm>🔔 Set all reminders</BtnSm>
        </Topbar>
        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
            {kpis.map((s) => (
              <Card key={s.l} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 500, color: s.c }}>{s.n}</div>
                <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>{s.l}</div>
              </Card>
            ))}
          </div>

          <div>
            <SectionLabel>Requires immediate attention</SectionLabel>
            {lapsedItems.length === 0 ? (
              <EmptyState text="No lapsed policies — nice." />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {lapsedItems.map(({ policy, days }) => (
                  <LapsedCard key={policy.id} policy={policy} days={days} />
                ))}
              </div>
            )}
          </div>

          <div>
            <SectionLabel>Upcoming renewals</SectionLabel>
            {upcomingItems.length === 0 ? (
              <EmptyState text="No renewable policies due." />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {upcomingItems.map(({ policy, days }) => (
                  <UpcomingCard key={policy.id} policy={policy} days={days} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}