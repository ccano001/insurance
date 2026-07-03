"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { KYC_PROFILE, KYC_SECTIONS } from "@/lib/insurance-data"
import { Card, CardTitle, Checkbox, IconBtn, Pill, Sidebar, Topbar } from "./ui"

// ─── Data model ─────────────────────────────────────────────────────────────
// The real product's KYC page is a lead-gen tool: an FA generates a fact-find
// link per prospect, the prospect fills it in, a report auto-generates, and
// the FA follows up. This is the list of those generated links/reports —
// distinct from a single client's completed financial profile.

type KycRecord = {
  id: number
  contactName: string
  spouseName: string
  dateCreated: string   // "18 Jun 2026 22:01"
  dateLastSaved: string // "18 Jun 2026 14:10"
  dateExpire: string    // "18 Jul 2026"
  includeSummary: boolean
  includeSnapshot: boolean
}

const SEED: KycRecord[] = [
  {
    id: 1,
    contactName: "Cenisario Cano-Rosales",
    spouseName: "",
    dateCreated: "18 Jun 2026 22:01",
    dateLastSaved: "18 Jun 2026 14:10",
    dateExpire: "18 Jul 2026",
    includeSummary: true,
    includeSnapshot: true,
  },
]

// ─── Date helpers ───────────────────────────────────────────────────────────

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function formatDate(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function formatDateTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, "0")
  const mm = String(d.getMinutes()).padStart(2, "0")
  return `${formatDate(d)} ${hh}:${mm}`
}

/** Native <input type="date"> gives "2026-07-18" — convert to the app's "18 Jul 2026" display format. */
function formatDateFromISO(iso: string): string {
  if (!iso) return ""
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return ""
  return `${d} ${MONTHS[m - 1]} ${y}`
}

function parseDate(dateStr: string): Date | null {
  const m = dateStr.match(/^(\d{1,2}) (\w{3}) (\d{4})/)
  if (!m) return null
  const month = MONTHS.indexOf(m[2])
  if (month === -1) return null
  return new Date(Number(m[3]), month, Number(m[1]))
}

function isExpired(dateExpire: string): boolean {
  const d = parseDate(dateExpire)
  if (!d) return false
  const today = new Date()
  return d.getTime() < new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
}

// ─── Report inclusion indicator ────────────────────────────────────────────
function IncludedTick({ included, label }: { included: boolean; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
      <span style={{ color: included ? "#3B6D11" : "#D3D1C7", fontWeight: 700 }}>{included ? "✓" : "—"}</span>
      <span style={{ color: included ? "#2C2C2A" : "#B4B2A9" }}>{label}</span>
    </div>
  )
}

// ─── Create new KYC link modal ──────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: "100%",
  fontSize: 14,
  padding: "10px 12px",
  borderRadius: 10,
  border: "none",
  background: "#F4F5F7",
  color: "#2C2C2A",
  outline: "none",
}

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 500,
  color: "#888780",
  marginBottom: 4,
  display: "block",
}

function CreateKycModal({ onClose, onCreate }: { onClose: () => void; onCreate: (r: Omit<KycRecord, "id">) => void }) {
  const [contactName, setContactName] = useState("")
  const [spouseName, setSpouseName] = useState("")
  const [expireIso, setExpireIso] = useState("")
  const [includeSummary, setIncludeSummary] = useState(true)
  const [includeSnapshot, setIncludeSnapshot] = useState(true)

  const canSave = contactName.trim().length > 0

  function handleSave() {
    const now = new Date()
    onCreate({
      contactName: contactName.trim(),
      spouseName: spouseName.trim(),
      dateCreated: formatDateTime(now),
      dateLastSaved: formatDateTime(now),
      dateExpire: expireIso ? formatDateFromISO(expireIso) : formatDate(new Date(now.getTime() + 30 * 86_400_000)),
      includeSummary,
      includeSnapshot,
    })
    onClose()
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        background: "#fff", borderRadius: 16, padding: 28, width: 440,
        display: "flex", flexDirection: "column", gap: 16,
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>Generate new KYC link</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#888780" }}>✕</button>
        </div>
        <div style={{ fontSize: 12, color: "#888780" }}>
          Creates a fact-find link a prospect fills in themselves. Their report generates automatically once submitted.
        </div>

        <div>
          <span style={labelStyle}>Contact name *</span>
          <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Full name" style={inputStyle} />
        </div>
        <div>
          <span style={labelStyle}>Spouse name</span>
          <input value={spouseName} onChange={(e) => setSpouseName(e.target.value)} placeholder="Optional" style={inputStyle} />
        </div>
        <div>
          <span style={labelStyle}>Link expires</span>
          <input type="date" value={expireIso} onChange={(e) => setExpireIso(e.target.value)} style={inputStyle} />
          <div style={{ fontSize: 11, color: "#888780", marginTop: 4 }}>Defaults to 30 days from today if left blank.</div>
        </div>
        <div style={{ background: "#F4F5F7", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A" }}>Include in generated report</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={() => setIncludeSummary((v) => !v)}>
            <Checkbox checked={includeSummary} onChange={() => setIncludeSummary((v) => !v)} />
            <span style={{ fontSize: 13, color: "#2C2C2A", cursor: "pointer" }}>Summary infographics</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={() => setIncludeSnapshot((v) => !v)}>
            <Checkbox checked={includeSnapshot} onChange={() => setIncludeSnapshot((v) => !v)} />
            <span style={{ fontSize: 13, color: "#2C2C2A", cursor: "pointer" }}>Snapshot</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
          <button onClick={onClose} style={{ fontSize: 13, padding: "10px 20px", borderRadius: 9, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}>
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            style={{
              fontSize: 13, padding: "10px 24px", borderRadius: 9, border: "none",
              background: canSave ? "#185FA5" : "#B4B2A9",
              color: "#fff", cursor: canSave ? "pointer" : "not-allowed", fontWeight: 500,
            }}
          >
            Generate link
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Report preview — reuses the previously-built single-profile view ──────
// The underlying financial-profile data (KYC_PROFILE / KYC_SECTIONS) is
// still a single shared mock, so every record previews the same figures
// under a different contact's name. Real per-submission data would need
// each record to carry its own answers once the actual fact-find form exists.
function KycReportPreview({ record, onBack }: { record: KycRecord; onBack: () => void }) {
  const completedCount = KYC_SECTIONS.filter((s) => s.status === "complete").length
  const pct = Math.round((completedCount / KYC_SECTIONS.length) * 100)

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb={`KYC · ${record.contactName}`}>
          <IconBtn icon="print" title="Print" onClick={() => window.print()} />
          <IconBtn icon="share" title="Share" />
        </Topbar>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <button
            onClick={onBack}
            style={{ alignSelf: "flex-start", fontSize: 13, color: "#185FA5", background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            ← Back to all KYC links
          </button>

          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <CardTitle>
                <span style={{ marginBottom: 0 }}>Fact-find completion</span>
              </CardTitle>
              <span style={{ fontSize: 12, color: "#888780" }}>Last saved {record.dateLastSaved}</span>
            </div>
            <div style={{ background: "#F1EFE8", borderRadius: 4, height: 8, overflow: "hidden", marginBottom: 10 }}>
              <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? "#3B6D11" : "#854F0B", borderRadius: 4 }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {KYC_SECTIONS.map((s) => (
                <div key={s.title} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#2C2C2A" }}>{s.title}</span>
                  <Pill status={s.status === "complete" ? "done" : "pending"} label={s.status === "complete" ? "Complete" : "Incomplete"} />
                </div>
              ))}
            </div>
          </Card>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Card>
              <CardTitle>Financial profile</CardTitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  ["Risk profile", KYC_PROFILE.riskProfile],
                  ["Investment horizon", KYC_PROFILE.investmentHorizon],
                  ["Monthly income", `SGD ${KYC_PROFILE.monthlyIncome.toLocaleString()}`],
                  ["Monthly expenses", `SGD ${KYC_PROFILE.monthlyExpenses.toLocaleString()}`],
                  ["Net worth", `SGD ${KYC_PROFILE.netWorth.toLocaleString()}`],
                  ["Employment", KYC_PROFILE.employmentStatus],
                  ["Occupation", KYC_PROFILE.occupation],
                  ["Marital status", KYC_PROFILE.maritalStatus],
                  ["Dependents", String(KYC_PROFILE.numberOfDependents)],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, borderBottom: "0.5px solid #F1EFE8", paddingBottom: 6 }}>
                    <span style={{ color: "#888780" }}>{k}</span>
                    <span style={{ fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
            </Card>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Card>
                <CardTitle>Financial goals</CardTitle>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {KYC_PROFILE.financialGoals.map((g) => (
                    <div key={g} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12 }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#185FA5", flexShrink: 0 }} />
                      {g}
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <CardTitle>Existing debts</CardTitle>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {KYC_PROFILE.existingDebts.map((d) => (
                    <div key={d.type} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                      <span style={{ color: "#5F5E5A" }}>{d.type}</span>
                      <span>
                        SGD {d.amount.toLocaleString()}{" "}
                        <span style={{ color: "#888780" }}>(SGD {d.monthlyPayment}/mo)</span>
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main component — the list ─────────────────────────────────────────────
const GRID = "minmax(180px,1.8fr) minmax(110px,1fr) minmax(110px,1fr) minmax(100px,0.9fr) minmax(140px,1.3fr) 60px 70px 32px"

export function Kyc() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [records, setRecords] = useState<KycRecord[]>(SEED)
  const [showCreate, setShowCreate] = useState(false)

  const previewId = searchParams.get("preview")
  const previewRecord = previewId ? records.find((r) => r.id === Number(previewId)) : undefined

  function addRecord(r: Omit<KycRecord, "id">) {
    setRecords((prev) => [...prev, { ...r, id: Date.now() }])
  }

  function removeRecord(id: number) {
    setRecords((prev) => prev.filter((r) => r.id !== id))
  }

  if (previewRecord) {
    return <KycReportPreview record={previewRecord} onBack={() => router.push("/kyc")} />
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="KYC">
          <button
            onClick={() => setShowCreate(true)}
            style={{ fontSize: 14, padding: "6px 14px", borderRadius: 7, border: "none", background: "#185FA5", color: "#fff", cursor: "pointer" }}
          >
            + New KYC link
          </button>
        </Topbar>

        {showCreate && <CreateKycModal onClose={() => setShowCreate(false)} onCreate={addRecord} />}

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#888780" }}>
            KYC ({records.length})
          </div>

          {records.length === 0 ? (
            <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 10, padding: 24, textAlign: "center", fontSize: 13, color: "#888780" }}>
              No KYC links generated yet.
            </div>
          ) : (
            <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 10, overflowX: "auto", overflowY: "hidden" }}>
              <div style={{
                display: "grid", gridTemplateColumns: GRID, gap: "0 12px",
                padding: "8px 14px", borderBottom: "0.5px solid #E9E7E0",
              }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>CONTACT</div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>CREATED</div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>LAST SAVED</div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>EXPIRES</div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "#B4B2A9", letterSpacing: "0.05em" }}>REPORT INCLUDES</div>
                <div />
                <div />
                <div />
              </div>

              {records.map((r, idx) => {
                const expired = isExpired(r.dateExpire)
                return (
                  <div
                    key={r.id}
                    style={{
                      display: "grid", gridTemplateColumns: GRID, gap: "0 12px",
                      padding: "12px 14px", alignItems: "center",
                      borderTop: idx === 0 ? "none" : "0.5px solid #E9E7E0",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#2C2C2A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {r.contactName}
                      </div>
                      {r.spouseName && (
                        <div style={{ fontSize: 11, color: "#888780", marginTop: 1 }}>+ {r.spouseName}</div>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: "#5F5E5A" }}>{r.dateCreated}</div>
                    <div style={{ fontSize: 11, color: "#5F5E5A" }}>{r.dateLastSaved}</div>
                    <div>
                      <div style={{ fontSize: 11, color: expired ? "#A32D2D" : "#5F5E5A", fontWeight: expired ? 600 : 400 }}>
                        {r.dateExpire}
                      </div>
                      {expired && <div style={{ fontSize: 10, color: "#A32D2D" }}>Expired</div>}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      <IncludedTick included={r.includeSummary} label="Summary infographics" />
                      <IncludedTick included={r.includeSnapshot} label="Snapshot" />
                    </div>
                    <button
                      onClick={() => router.push(`/kyc?preview=${r.id}`)}
                      style={{ fontSize: 12, color: "#185FA5", background: "none", border: "none", cursor: "pointer", padding: 0, textAlign: "left" }}
                    >
                      Preview
                    </button>
                    <IconBtn icon="download" title="Download report" />
                    <IconBtn icon="trash" title="Delete" onClick={() => removeRecord(r.id)} />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}