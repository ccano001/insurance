"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useInsurance } from "@/lib/insurance-store"
import { BtnSm, Card, CardTitle, Sidebar, Topbar } from "./ui"

const FIELD_GROUPS = [
  {
    title: "Policy details",
    fields: [
      { key: "name",         label: "Policy name",    type: "text" },
      { key: "insurer",      label: "Insurer",        type: "text" },
      { key: "ref",          label: "Policy ref #",   type: "text" },
      { key: "type",         label: "Policy type",    type: "select",
        opts: ["Whole Life", "Whole Life w/CI", "Term", "Renewable", "Long Term Care", "Investment-linked"] },
      { key: "group",        label: "Group",          type: "select",
        opts: ["H&S", "Life", "Investment", "General"] },
      { key: "status",       label: "Status",         type: "select",
        opts: ["active", "lapsed", "paidup"] },
    ],
  },
  {
    title: "Owner & insured",
    fields: [
      { key: "Owner",        label: "Owner",          type: "text",   detail: true },
      { key: "Insured",      label: "Insured",        type: "text",   detail: true },
      { key: "Entry age",    label: "Entry age",      type: "text",   detail: true },
    ],
  },
  {
    title: "Dates & term",
    fields: [
      { key: "Effective date",  label: "Effective date",  type: "text", detail: true },
      { key: "Maturity date",   label: "Maturity date",   type: "text", detail: true },
      { key: "Term",            label: "Term",            type: "text", detail: true },
    ],
  },
  {
    title: "Premium & payment",
    fields: [
      { key: "Premium amount",  label: "Premium amount",  type: "text", detail: true },
      { key: "Frequency",       label: "Frequency",       type: "select", detail: true,
        opts: ["Yearly", "Half-yearly", "Quarterly", "Monthly", "Single"] },
      { key: "Payment term",    label: "Payment term",    type: "text", detail: true },
      { key: "Payment mode",    label: "Payment mode",    type: "select", detail: true,
        opts: ["Cash (Giro)", "CPF", "SRS", "Cash (Cheque)"] },
      { key: "Premium total",   label: "Premium total",   type: "text", detail: true },
    ],
  },
] as const

type FieldDef = {
  key: string
  label: string
  type: string
  opts?: readonly string[]
  detail?: boolean
}

export function EditPolicy({ id }: { id: number }) {
  const router = useRouter()
  const { policies, updatePolicy } = useInsurance()
  const policy = policies.find((p) => p.id === id)

  // Flat form state — top-level policy fields + details fields merged
  const [form, setForm] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!policy) return
    const flat: Record<string, string> = {
      name: policy.name,
      insurer: policy.insurer,
      ref: policy.ref,
      type: policy.type,
      group: policy.group,
      status: policy.status,
      maturity: policy.maturity,
    }
    // Pull all detail fields in
    Object.entries(policy.details).forEach(([k, v]) => {
      if (v !== undefined) flat[k] = v
    })
    setForm(flat)
  }, [policy])

  if (!policy) {
    return (
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar />
        <div style={{ flex: 1, background: "#F1EFE8", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 14, color: "#888780" }}>Policy not found.</div>
        </div>
      </div>
    )
  }

  function set(key: string, val: string) {
    setSaved(false)
    setForm((f) => ({ ...f, [key]: val }))
  }

  function handleSave() {
    if (!policy) return
    const topLevel = ["name", "insurer", "ref", "type", "group", "status"]
    const updatedDetails = { ...policy.details }
    const topUpdates: Record<string, string> = {}

    Object.entries(form).forEach(([k, v]) => {
      if (topLevel.includes(k)) {
        topUpdates[k] = v
      } else {
        updatedDetails[k] = v
      }
    })

    updatePolicy(id, {
      ...topUpdates,
      details: updatedDetails,
    })
    setSaved(true)
  }

  function renderField(f: FieldDef) {
    const val = form[f.key] ?? ""
    const inputStyle = {
      fontSize: 13,
      padding: "7px 10px",
      borderRadius: 6,
      border: "0.5px solid #B4B2A9",
      background: "#fff",
      color: "#2C2C2A",
      width: "100%",
    }
    return (
      <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label style={{ fontSize: 11, color: "#888780", fontWeight: 500 }}>{f.label}</label>
        {f.type === "select" && f.opts ? (
          <select value={val} onChange={(e) => set(f.key, e.target.value)} style={inputStyle}>
            {f.opts.map((o) => <option key={o}>{o}</option>)}
          </select>
        ) : (
          <input
            value={val}
            onChange={(e) => set(f.key, e.target.value)}
            style={inputStyle}
          />
        )}
      </div>
    )
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb={`Edit policy › ${policy.name}`}>
          <button
            onClick={() => router.push("/summary")}
            style={{ fontSize: 13, padding: "6px 14px", borderRadius: 7, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}
          >
            ← Back to Summary
          </button>
          <BtnSm onClick={handleSave}>{saved ? "✓ Saved" : "Save changes"}</BtnSm>
        </Topbar>

        {/* Policy identity banner */}
        <div style={{ padding: "16px 20px 0" }}>
          <div style={{ background: "#fff", border: "0.5px solid #D3D1C7", borderRadius: 10, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 9, background: "#F1EFE8", border: "0.5px solid #D3D1C7",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#5F5E5A",
            }}>
              {policy.insurer}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{policy.name}</div>
              <div style={{ fontSize: 12, color: "#888780", marginTop: 2 }}>
                {policy.ref} · {policy.type} ·{" "}
                <span style={{ color: policy.status === "lapsed" ? "#A32D2D" : "#3B6D11", fontWeight: 500 }}>
                  {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
                </span>
              </div>
            </div>
            {saved && (
              <div style={{ marginLeft: "auto", fontSize: 12, color: "#3B6D11", background: "#EAF3DE", padding: "4px 12px", borderRadius: 20, fontWeight: 500 }}>
                ✓ Changes saved
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          {FIELD_GROUPS.map((group) => (
            <Card key={group.title}>
              <CardTitle>{group.title}</CardTitle>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {(group.fields as readonly FieldDef[]).map(renderField)}
              </div>
            </Card>
          ))}

          {/* Sum assured section */}
          <Card>
            <CardTitle>Sum assured</CardTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {(["Death", "TPD", "Disability income", "Early CI", "CI", "PA", "H&S", "LTC"] as const).map((cat) => (
                <div key={cat} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 11, color: "#888780", fontWeight: 500 }}>{cat}</label>
                  <input
                    value={policy.sumAssured[cat]?.toString() ?? ""}
                    onChange={() => {}} // sum assured editing is a future enhancement
                    placeholder="—"
                    style={{
                      fontSize: 13, padding: "7px 10px", borderRadius: 6,
                      border: "0.5px solid #B4B2A9", background: "#F8F8F6",
                      color: "#2C2C2A", width: "100%",
                    }}
                  />
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, color: "#888780", marginTop: 10 }}>
              Sum assured editing coming soon — contact your developer to update these values.
            </div>
          </Card>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button
              onClick={() => router.push("/summary")}
              style={{ fontSize: 13, padding: "8px 18px", borderRadius: 7, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              style={{ fontSize: 13, padding: "8px 20px", borderRadius: 7, border: "none", background: "#185FA5", color: "#fff", cursor: "pointer", fontWeight: 500 }}
            >
              {saved ? "✓ Saved" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
