"use client"

import { useEffect, useState } from "react"
import { useInsurance, type SumAssured } from "@/lib/insurance-store"

// ─── Shared input style ───────────────────────────────────────────────────────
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

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: "none",
  cursor: "pointer",
}

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 500,
  color: "#888780",
  marginBottom: 4,
  display: "block",
}

// ─── Formatting / constraint helpers ───────────────────────────────────────────

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Native <input type="date"> gives "2028-10-15" — convert to the app's "15 Oct 2028" display format. */
function formatDateDisplay(iso: string): string {
  if (!iso) return ""
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return ""
  return `${d} ${MONTHS[m - 1]} ${y}`
}

/** Raw numeric string -> "SGD 1,234.56". Always two decimal places, always the SGD prefix — this is what the free-text field used to skip, which is how an unformatted "2300" got into the summary table. */
function formatSGD(raw: string): string {
  const n = Number(raw)
  if (!raw || Number.isNaN(n)) return "SGD 0.00"
  return `SGD ${n.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const TERM_PRESETS = ["Whole Life", "Renewable", "Single Premium"]

// ─── Toggle switch ────────────────────────────────────────────────────────────
function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => onChange(!on)}>
      <div style={{
        width: 40, height: 22, borderRadius: 11, background: on ? "#185FA5" : "#D3D1C7",
        position: "relative", transition: "background 0.2s", flexShrink: 0,
      }}>
        <div style={{
          width: 16, height: 16, borderRadius: "50%", background: "#fff",
          position: "absolute", top: 3, left: on ? 21 : 3, transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }} />
      </div>
      <span style={{ fontSize: 13, color: "#2C2C2A" }}>{label}</span>
    </div>
  )
}

// ─── Field ────────────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={labelStyle}>{label}</span>
      {children}
    </div>
  )
}

// ─── Currency input — "SGD" prefix + numeric-only field, formatted at save time ──
function CurrencyInput({ value, onChange, placeholder = "0.00" }: {
  value: string; onChange: (v: string) => void; placeholder?: string
}) {
  return (
    <div style={{ ...inputStyle, display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 13, color: "#888780", fontWeight: 500, flexShrink: 0 }}>SGD</span>
      <input
        type="number"
        min={0}
        step="0.01"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ border: "none", background: "transparent", outline: "none", fontSize: 14, color: "#2C2C2A", flex: 1, padding: 0, minWidth: 0 }}
      />
    </div>
  )
}

// ─── Age input — numeric only, "Years" composed on save ───────────────────────
function AgeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ ...inputStyle, display: "flex", alignItems: "center", gap: 6 }}>
      <input
        type="number"
        min={0}
        max={120}
        step={1}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. 35"
        style={{ border: "none", background: "transparent", outline: "none", fontSize: 14, color: "#2C2C2A", flex: 1, padding: 0, minWidth: 0 }}
      />
      <span style={{ fontSize: 13, color: "#888780", flexShrink: 0 }}>Years</span>
    </div>
  )
}

// ─── Term field — preset select (Whole Life / Renewable / Single Premium) or a
// constrained numeric years field. Term is sometimes a fixed label, sometimes a
// number of years, so free text let either shape slip in inconsistently. ──────
function TermField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const presetActive = TERM_PRESETS.includes(value)
  const [customMode, setCustomMode] = useState(!presetActive && value !== "")
  const customYears = value.match(/^(\d+)/)?.[1] ?? ""

  return (
    <Field label={label}>
      <select
        value={customMode ? "custom" : presetActive ? value : ""}
        onChange={(e) => {
          if (e.target.value === "custom") {
            setCustomMode(true)
            onChange("")
          } else {
            setCustomMode(false)
            onChange(e.target.value)
          }
        }}
        style={selectStyle}
      >
        <option value="" disabled>Select term</option>
        {TERM_PRESETS.map((o) => <option key={o} value={o}>{o}</option>)}
        <option value="custom">Fixed number of years</option>
      </select>
      {customMode && (
        <input
          type="number"
          min={1}
          max={99}
          step={1}
          inputMode="numeric"
          value={customYears}
          onChange={(e) => onChange(e.target.value ? `${e.target.value} Years` : "")}
          placeholder="Number of years"
          style={{ ...inputStyle, marginTop: 8 }}
        />
      )}
    </Field>
  )
}

// ─── Coverage mini-card ───────────────────────────────────────────────────────
function CoverageCard({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const active = value.length > 0
  return (
    <div style={{
      background: "#F4F5F7",
      borderRadius: 10,
      padding: "10px 12px",
      border: `1.5px solid ${active ? "#185FA5" : "transparent"}`,
      transition: "border-color 0.15s",
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: active ? "#185FA5" : "#888780", marginBottom: 6, letterSpacing: "0.05em" }}>
        {label}
      </div>
      <input
        type="number"
        min={0}
        step="1"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="—"
        style={{ ...inputStyle, background: "transparent", padding: "0", fontSize: 15, fontWeight: 500 }}
      />
    </div>
  )
}

// ─── Step indicator ───────────────────────────────────────────────────────────
function Steps({ current, total }: { current: number; total: number }) {
  const labels = ["Core details", "Coverage", "Premiums", "Riders"]
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 24 }}>
      {labels.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <div key={label} style={{ display: "flex", alignItems: "center", flex: i < total - 1 ? 1 : undefined }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 600,
                background: done ? "#185FA5" : active ? "#185FA5" : "#E8E6E0",
                color: done || active ? "#fff" : "#888780",
              }}>
                {done ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 10, fontWeight: active ? 600 : 400, color: active ? "#185FA5" : "#888780", whiteSpace: "nowrap" }}>
                {label}
              </span>
            </div>
            {i < total - 1 && (
              <div style={{ flex: 1, height: 1, background: done ? "#185FA5" : "#E8E6E0", margin: "0 6px", marginBottom: 18 }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Rider card ───────────────────────────────────────────────────────────────
type Rider = { name: string; category: string; premium: string; coverage: string }

const RIDER_CATEGORIES = ["", "Death", "TPD", "Disability income", "Early CI", "CI", "PA", "H&S", "LTC"]

function RiderCard({ rider, index, onChange, onRemove }: {
  rider: Rider; index: number; onChange: (r: Rider) => void; onRemove: () => void
}) {
  return (
    <div style={{ background: "#F4F5F7", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#185FA5" }}>Rider {index + 1}</span>
        <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer", color: "#888780", fontSize: 14 }}>✕</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Field label="Rider name">
          <input value={rider.name} onChange={(e) => onChange({ ...rider, name: e.target.value })} placeholder="e.g. CI Rider" style={inputStyle} />
        </Field>
        <Field label="Adds coverage to">
          <select value={rider.category} onChange={(e) => onChange({ ...rider, category: e.target.value })} style={selectStyle}>
            <option value="">General (no coverage category)</option>
            {RIDER_CATEGORIES.filter((c) => c).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Field label="Rider premium">
          <CurrencyInput value={rider.premium} onChange={(v) => onChange({ ...rider, premium: v })} />
        </Field>
        <Field label="Coverage amount">
          <CurrencyInput value={rider.coverage} onChange={(v) => onChange({ ...rider, coverage: v })} placeholder="0" />
        </Field>
      </div>
      <div style={{ fontSize: 11, color: "#888780" }}>
        ✓ Inherits insurer, holder, frequency and payment term from main policy
        {rider.category && " · counts toward this policy's " + rider.category + " coverage total"}
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
const EMPTY_FORM = {
  group: "Life", insurer: "", name: "", ref: "", type: "Whole Life",
  owner: "", insuredSameAsOwner: true, insured: "",
  effectiveDate: "", maturityDate: "", entryAge: "", term: "",
  premiumAmount: "", frequency: "Yearly", paymentTerm: "", paymentMode: "Cash (Giro)", premiumTotal: "",
}

const EMPTY_COVERAGE = { Death: "", TPD: "", "Disability income": "", "Early CI": "", CI: "", PA: "", "H&S": "", LTC: "" }

export function AddPolicyModal({ onClose }: { onClose: () => void }) {
  const { addPolicy } = useInsurance()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(EMPTY_FORM)
  const [coverage, setCoverage] = useState<Record<string, string>>(EMPTY_COVERAGE)
  const [riders, setRiders] = useState<Rider[]>([])

  function set(key: string, val: string | boolean) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  // When Term is a fixed number of years (e.g. "15 Years") and an Effective
  // date is set, auto-populate Maturity date = Effective date + Term years.
  // Doesn't apply to the "Whole Life" / "Renewable" / "Single Premium"
  // presets, since those have no fixed numeric duration to calculate from.
  // Recalculates whenever either input changes — if the advisor manually
  // edits Maturity date afterward, that edit sticks until Effective date or
  // Term changes again, at which point it's recalculated and overwritten.
  useEffect(() => {
    const m = form.term.match(/^(\d+)\s*Years?$/i)
    if (!m || !form.effectiveDate) return
    const years = Number(m[1])
    const [y, mo, d] = form.effectiveDate.split("-").map(Number)
    if (!y || !mo || !d) return
    const maturity = new Date(y + years, mo - 1, d)
    const iso = `${maturity.getFullYear()}-${String(maturity.getMonth() + 1).padStart(2, "0")}-${String(maturity.getDate()).padStart(2, "0")}`
    setForm((f) => ({ ...f, maturityDate: iso }))
  }, [form.effectiveDate, form.term])

  function handleSubmit() {
    const sumAssured: Record<string, number> = {}
    Object.entries(coverage).forEach(([k, v]) => {
      const n = parseFloat(v.replace(/[^0-9.]/g, ""))
      if (!isNaN(n) && n > 0) sumAssured[k] = n
    })

    // Structured riders — each optionally tagged with a coverage category.
    // Categorized riders fold their coverage amount into sumAssured so they
    // actually count toward the policy's (and the group's) coverage totals,
    // instead of being invisible text like the old joined-string version.
    const riderRecords = riders
      .filter((r) => r.name.trim().length > 0)
      .map((r, i) => {
        const coverageNum = parseFloat(r.coverage.replace(/[^0-9.]/g, "")) || 0
        if (r.category && coverageNum > 0) {
          sumAssured[r.category] = (sumAssured[r.category] ?? 0) + coverageNum
        }
        return {
          id: Date.now() + i,
          name: r.name.trim(),
          category: (r.category || undefined) as keyof SumAssured | undefined,
          premium: formatSGD(r.premium),
          coverage: coverageNum,
        }
      })

    const maturityDisplay = formatDateDisplay(form.maturityDate)
    const premiumAmountDisplay = formatSGD(form.premiumAmount)
    addPolicy({
      group: form.group,
      insurer: form.insurer || "—",
      name: form.name,
      ref: form.ref,
      type: form.type,
      maturity: maturityDisplay,
      premium: `${premiumAmountDisplay} / ${form.frequency.toLowerCase()}`,
      status: "active",
      sumAssured,
      riders: riderRecords.length > 0 ? riderRecords : undefined,
      details: {
        Owner: form.owner,
        Insured: form.insuredSameAsOwner ? form.owner : form.insured,
        "Effective date": formatDateDisplay(form.effectiveDate),
        "Maturity date": maturityDisplay,
        "Entry age": form.entryAge ? `${form.entryAge} Years` : "",
        Term: form.term,
        "Premium amount": premiumAmountDisplay,
        Frequency: form.frequency,
        "Payment term": form.paymentTerm || form.term,
        "Payment mode": form.paymentMode,
        "Premium total": formatSGD(form.premiumTotal || form.premiumAmount),
      },
    })
    onClose()
  }

  // No step gating — every field is optional. Advisors filling this out
  // mid-conversation with a client shouldn't get blocked from moving forward
  // just because a name or premium isn't known yet. The * on a few labels
  // is still a soft hint of what's typically expected, not an enforced rule.

  const stepContent = [
    // ── Step 1: Core details ──────────────────────────────────────────────────
    <div key="s1" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: "#F4F5F7", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A" }}>Owner & insured</div>
        <Field label="Policy owner *">
          <input value={form.owner} onChange={(e) => set("owner", e.target.value)} placeholder="Full name" style={inputStyle} />
        </Field>
        <Toggle on={form.insuredSameAsOwner} onChange={(v) => set("insuredSameAsOwner", v)} label="Life assured is same as policy holder" />
        {!form.insuredSameAsOwner && (
          <Field label="Life assured (insured)">
            <input value={form.insured} onChange={(e) => set("insured", e.target.value)} placeholder="Full name" style={inputStyle} />
          </Field>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Field label="Policy name *">
          <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. AIA Power Critical Cover" style={inputStyle} />
        </Field>
        <Field label="Insurer">
          <input value={form.insurer} onChange={(e) => set("insurer", e.target.value)} placeholder="e.g. AIA Singapore" style={inputStyle} />
        </Field>
        <Field label="Policy ref #">
          <input value={form.ref} onChange={(e) => set("ref", e.target.value)} placeholder="e.g. 05834" style={inputStyle} />
        </Field>
        <Field label="Group">
          <select value={form.group} onChange={(e) => set("group", e.target.value)} style={selectStyle}>
            {["H&S", "Life", "Investment", "General"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Policy type">
          <select value={form.type} onChange={(e) => set("type", e.target.value)} style={selectStyle}>
            {["Whole Life", "Whole Life w/CI", "Term", "Renewable", "Long Term Care", "Investment-linked"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Effective date">
          <input type="date" value={form.effectiveDate} onChange={(e) => set("effectiveDate", e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Maturity date">
          <input type="date" value={form.maturityDate} onChange={(e) => set("maturityDate", e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Entry age">
          <AgeInput value={form.entryAge} onChange={(v) => set("entryAge", v)} />
        </Field>
        <TermField label="Term" value={form.term} onChange={(v) => set("term", v)} />
      </div>
    </div>,

    // ── Step 2: Coverage & benefits ───────────────────────────────────────────
    <div key="s2" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 13, color: "#5F5E5A" }}>Enter sum assured amounts. Leave blank if not applicable.</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {Object.keys(EMPTY_COVERAGE).map((cat) => (
          <CoverageCard key={cat} label={cat} value={coverage[cat]} onChange={(v) => setCoverage((c) => ({ ...c, [cat]: v }))} />
        ))}
      </div>
    </div>,

    // ── Step 3: Premiums & payments ───────────────────────────────────────────
    <div key="s3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <Field label="Premium amount *">
        <CurrencyInput value={form.premiumAmount} onChange={(v) => set("premiumAmount", v)} />
      </Field>
      <Field label="Premium total">
        <CurrencyInput value={form.premiumTotal} onChange={(v) => set("premiumTotal", v)} />
      </Field>
      <Field label="Frequency">
        <select value={form.frequency} onChange={(e) => set("frequency", e.target.value)} style={selectStyle}>
          {["Yearly", "Half-yearly", "Quarterly", "Monthly", "Single"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Payment mode">
        <select value={form.paymentMode} onChange={(e) => set("paymentMode", e.target.value)} style={selectStyle}>
          {["Cash (Giro)", "CPF", "SRS", "Cash (Cheque)"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <TermField label="Payment term" value={form.paymentTerm} onChange={(v) => set("paymentTerm", v)} />
    </div>,

    // ── Step 4: Riders ────────────────────────────────────────────────────────
    <div key="s4" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 13, color: "#5F5E5A" }}>Riders inherit insurer, policy holder, frequency and payment term from the main policy.</div>
      {riders.map((r, i) => (
        <RiderCard
          key={i}
          rider={r}
          index={i}
          onChange={(updated) => setRiders((rs) => rs.map((x, j) => j === i ? updated : x))}
          onRemove={() => setRiders((rs) => rs.filter((_, j) => j !== i))}
        />
      ))}
      <button
        onClick={() => setRiders((rs) => [...rs, { name: "", category: "", premium: "", coverage: "" }])}
        style={{ fontSize: 13, color: "#185FA5", background: "#EEF5FC", border: "1.5px dashed #185FA5", borderRadius: 10, padding: "12px", cursor: "pointer", fontWeight: 500 }}
      >
        + Add rider
      </button>
      {step === 3 && (
        <div style={{ background: "#F4F5F7", borderRadius: 10, padding: 16, marginTop: 4 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A", marginBottom: 10 }}>Summary</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              ["Policy", form.name || "—"],
              ["Insurer", form.insurer || "—"],
              ["Owner", form.owner || "—"],
              ["Insured", form.insuredSameAsOwner ? form.owner || "—" : form.insured || "—"],
              ["Premium", `${formatSGD(form.premiumAmount)} · ${form.frequency}`],
              ["Riders", riders.length > 0 ? `${riders.length} rider(s)` : "None"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "#888780" }}>{k}</span>
                <span style={{ fontWeight: 500, color: "#2C2C2A" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>,
  ]

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        background: "#fff", borderRadius: 16, padding: 28, width: 620,
        maxHeight: "90vh", overflow: "auto", display: "flex", flexDirection: "column", gap: 0,
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>Add new policy</div>
            <div style={{ fontSize: 12, color: "#888780", marginTop: 2 }}>Step {step + 1} of 4</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#888780" }}>✕</button>
        </div>

        <Steps current={step} total={4} />

        {stepContent[step]}

        {/* Footer nav */}
        <div style={{ display: "flex", gap: 10, marginTop: 24, paddingTop: 16, borderTop: "0.5px solid #F1EFE8" }}>
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              style={{ fontSize: 13, padding: "10px 20px", borderRadius: 9, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}
            >
              ← Back
            </button>
          )}
          <div style={{ flex: 1 }} />
          <button
            onClick={onClose}
            style={{ fontSize: 13, padding: "10px 20px", borderRadius: 9, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}
          >
            Cancel
          </button>
          {step < 3 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              style={{
                fontSize: 13, padding: "10px 24px", borderRadius: 9, border: "none",
                background: "#185FA5",
                color: "#fff", cursor: "pointer", fontWeight: 500,
              }}
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              style={{ fontSize: 13, padding: "10px 24px", borderRadius: 9, border: "none", background: "#3B6D11", color: "#fff", cursor: "pointer", fontWeight: 500 }}
            >
              ✓ Save policy
            </button>
          )}
        </div>
      </div>
    </div>
  )
}