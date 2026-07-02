"use client"

import { useEffect, useState, type CSSProperties } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useClients, type ClientRecord } from "@/lib/client-store"
import { Card, CardTitle, Checkbox, Sidebar, Topbar } from "./ui"

// ─── Shared field styling — same conventions as add-policy-modal.tsx ───────
const inputStyle: CSSProperties = {
  width: "100%",
  fontSize: 14,
  padding: "10px 12px",
  borderRadius: 10,
  border: "none",
  background: "#F4F5F7",
  color: "#2C2C2A",
  outline: "none",
}

const selectStyle: CSSProperties = { ...inputStyle, appearance: "none", cursor: "pointer" }

const labelStyle: CSSProperties = {
  fontSize: 11,
  fontWeight: 500,
  color: "#888780",
  marginBottom: 4,
  display: "block",
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={labelStyle}>{label}</span>
      {children}
    </div>
  )
}

// ─── Option lists ───────────────────────────────────────────────────────────
const SALUTATIONS = ["N.A", "Mr", "Mrs", "Ms", "Dr"]
const COUNTRIES = ["", "Singapore", "Malaysia", "Others"]
const NATIONALITIES = ["", "Singaporean", "Singapore PR", "Malaysian", "Others"]
const ETHNIC_RACES = ["N.A", "Chinese", "Malay", "Indian", "Others"]
const PHONE_CODES = ["+65", "+60", "+1", "+44", "Other"]
const LICENSE_TYPES = ["N.A.", "CMFAS", "Others"]
const EMPLOYMENT_STATUSES = ["N.A", "Employed", "Self-employed", "Unemployed", "Retired"]
const CLIENT_TYPES = ["N.A.", "Prospect", "Client", "VIP"]
const MARITAL_STATUSES = ["N.A.", "Single", "Married", "Divorced", "Widowed"]
const QUALIFICATIONS = ["N.A", "Secondary", "Diploma", "Bachelor's", "Master's", "Doctorate"]
const LANGUAGES = ["English", "Mandarin", "Malay", "Tamil", "Others"]

function blankRecord(name: string): ClientRecord {
  return {
    id: Date.now(),
    salutation: "N.A",
    fullName: name,
    familyName: "",
    preferredName: name,
    contactGroups: "",
    nationality: "",
    permResident: false,
    ethnicRace: "N.A",
    idNumber: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    phoneCountryCode: "+65",
    phoneNumber: "",
    resCountry: "",
    resPostalCode: "",
    resAddress: "",
    resAddress2: "",
    resUnitNo: "",
    mailingSameAsResidential: false,
    mailCountry: "",
    mailPostalCode: "",
    mailAddress: "",
    mailAddress2: "",
    mailUnitNo: "",
    licenseNo: "",
    licenseType: "N.A.",
    companyName: "",
    companyDesignation: "",
    employmentStatus: "N.A",
    companyEmail: "",
    companyPhoneCountryCode: "+65",
    companyPhoneNumber: "",
    companyCountry: "",
    companyPostalCode: "",
    companyAddress: "",
    companyAddress2: "",
    companyUnitNo: "",
    clientType: "N.A.",
    maritalStatus: "N.A.",
    highestQualification: "N.A",
    spokenLanguages: [],
    writtenLanguages: [],
    smoker: false,
    politicallyExposed: false,
    notes: "",
  }
}

// ─── Masked ID field — lightweight nod to the real product's PDPA locking,
// without building the full multi-document reveal/unlock system ───────────
function IdField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input
        type={revealed ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="ID / Passport / Biz Reg No"
        style={{ ...inputStyle, flex: 1 }}
      />
      <button
        onClick={() => setRevealed((r) => !r)}
        type="button"
        style={{ fontSize: 11, padding: "0 12px", borderRadius: 10, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}
      >
        {revealed ? "Hide" : "Show"}
      </button>
    </div>
  )
}

function CheckboxRow({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={onChange}>
      <Checkbox checked={checked} onChange={onChange} />
      <span style={{ fontSize: 13, color: "#2C2C2A" }}>{label}</span>
    </div>
  )
}

export function ClientProfile() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { findByName, saveClient } = useClients()
  const name = searchParams.get("name") ?? ""

  const [record, setRecord] = useState<ClientRecord>(() => findByName(name) ?? blankRecord(name))
  const [saved, setSaved] = useState(false)

  // Re-sync if the ?name= param changes to a different client without a full page reload
  useEffect(() => {
    setRecord(findByName(name) ?? blankRecord(name))
    setSaved(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name])

  function set<K extends keyof ClientRecord>(key: K, value: ClientRecord[K]) {
    setRecord((r) => ({ ...r, [key]: value }))
    setSaved(false)
  }

  function toggleLanguage(list: "spokenLanguages" | "writtenLanguages", lang: string) {
    setRecord((r) => {
      const arr = r[list]
      const next = arr.includes(lang) ? arr.filter((l) => l !== lang) : [...arr, lang]
      return { ...r, [list]: next }
    })
    setSaved(false)
  }

  function handleSave() {
    saveClient(record)
    setSaved(true)
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb={`Client · ${record.fullName || "New contact"}`}>
          <button
            onClick={() => router.push("/summary")}
            style={{ fontSize: 13, padding: "6px 12px", borderRadius: 7, border: "0.5px solid #D3D1C7", background: "#fff", color: "#5F5E5A", cursor: "pointer" }}
          >
            View policies →
          </button>
          <button
            onClick={handleSave}
            style={{
              fontSize: 14, padding: "6px 14px", borderRadius: 7, border: "none",
              background: saved ? "#3B6D11" : "#185FA5", color: "#fff", cursor: "pointer", fontWeight: 500,
            }}
          >
            {saved ? "✓ Saved" : "Save"}
          </button>
        </Topbar>

        <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14, maxWidth: 900 }}>
          <Card>
            <CardTitle>Identity</CardTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Salutation">
                <select value={record.salutation} onChange={(e) => set("salutation", e.target.value)} style={selectStyle}>
                  {SALUTATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Full name *">
                <input value={record.fullName} onChange={(e) => set("fullName", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Family name">
                <input value={record.familyName} onChange={(e) => set("familyName", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Preferred name">
                <input value={record.preferredName} onChange={(e) => set("preferredName", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Contact group(s)">
                <input value={record.contactGroups} onChange={(e) => set("contactGroups", e.target.value)} placeholder="e.g. family, office, team" style={inputStyle} />
              </Field>
              <Field label="Nationality">
                <select value={record.nationality} onChange={(e) => set("nationality", e.target.value)} style={selectStyle}>
                  <option value="" disabled>-- Select Nationality --</option>
                  {NATIONALITIES.filter((n) => n).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Ethnic race">
                <select value={record.ethnicRace} onChange={(e) => set("ethnicRace", e.target.value)} style={selectStyle}>
                  {ETHNIC_RACES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="ID / Birth cert / Passport / Biz reg no">
                <IdField value={record.idNumber} onChange={(v) => set("idNumber", v)} />
              </Field>
              <Field label="Date of birth">
                <input type="date" value={record.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Gender">
                <div style={{ display: "flex", gap: 16, alignItems: "center", height: "100%" }}>
                  {(["Female", "Male"] as const).map((g) => (
                    <label key={g} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#2C2C2A", cursor: "pointer" }}>
                      <input type="radio" name="gender" checked={record.gender === g} onChange={() => set("gender", g)} />
                      {g}
                    </label>
                  ))}
                </div>
              </Field>
              <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 10 }}>
                <CheckboxRow checked={record.permResident} onChange={() => set("permResident", !record.permResident)} label="Perm. Resident" />
              </div>
              <Field label="Email">
                <input type="email" value={record.email} onChange={(e) => set("email", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Phone">
                <div style={{ display: "flex", gap: 8 }}>
                  <select value={record.phoneCountryCode} onChange={(e) => set("phoneCountryCode", e.target.value)} style={{ ...selectStyle, width: 84, flexShrink: 0 }}>
                    {PHONE_CODES.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <input value={record.phoneNumber} onChange={(e) => set("phoneNumber", e.target.value)} style={{ ...inputStyle, flex: 1 }} />
                </div>
              </Field>
            </div>
          </Card>

          <Card>
            <CardTitle>Address</CardTitle>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A", marginBottom: 10 }}>Residential address</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
              <Field label="Country">
                <select value={record.resCountry} onChange={(e) => set("resCountry", e.target.value)} style={selectStyle}>
                  <option value="" disabled>- Select Country -</option>
                  {COUNTRIES.filter((c) => c).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Postal code">
                <input value={record.resPostalCode} onChange={(e) => set("resPostalCode", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Address">
                <input value={record.resAddress} onChange={(e) => set("resAddress", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Address 2">
                <input value={record.resAddress2} onChange={(e) => set("resAddress2", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Unit no">
                <input value={record.resUnitNo} onChange={(e) => set("resUnitNo", e.target.value)} style={inputStyle} />
              </Field>
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A", marginBottom: 10 }}>Mailing address</div>
            <div style={{ marginBottom: 10 }}>
              <CheckboxRow
                checked={record.mailingSameAsResidential}
                onChange={() => set("mailingSameAsResidential", !record.mailingSameAsResidential)}
                label="Same as residential address"
              />
            </div>
            {!record.mailingSameAsResidential && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <Field label="Mailing country">
                  <select value={record.mailCountry} onChange={(e) => set("mailCountry", e.target.value)} style={selectStyle}>
                    <option value="" disabled>- Select Country -</option>
                    {COUNTRIES.filter((c) => c).map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </Field>
                <Field label="Mailing postal code">
                  <input value={record.mailPostalCode} onChange={(e) => set("mailPostalCode", e.target.value)} style={inputStyle} />
                </Field>
                <Field label="Mailing address">
                  <input value={record.mailAddress} onChange={(e) => set("mailAddress", e.target.value)} style={inputStyle} />
                </Field>
                <Field label="Mailing address 2">
                  <input value={record.mailAddress2} onChange={(e) => set("mailAddress2", e.target.value)} style={inputStyle} />
                </Field>
                <Field label="Mailing unit no">
                  <input value={record.mailUnitNo} onChange={(e) => set("mailUnitNo", e.target.value)} style={inputStyle} />
                </Field>
              </div>
            )}
          </Card>

          <Card>
            <CardTitle>Profession</CardTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
              <Field label="License no">
                <input value={record.licenseNo} onChange={(e) => set("licenseNo", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="License type">
                <select value={record.licenseType} onChange={(e) => set("licenseType", e.target.value)} style={selectStyle}>
                  {LICENSE_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Company name">
                <input value={record.companyName} onChange={(e) => set("companyName", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Company designation">
                <input value={record.companyDesignation} onChange={(e) => set("companyDesignation", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Employment status">
                <select value={record.employmentStatus} onChange={(e) => set("employmentStatus", e.target.value)} style={selectStyle}>
                  {EMPLOYMENT_STATUSES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Company email">
                <input type="email" value={record.companyEmail} onChange={(e) => set("companyEmail", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Company phone">
                <div style={{ display: "flex", gap: 8 }}>
                  <select value={record.companyPhoneCountryCode} onChange={(e) => set("companyPhoneCountryCode", e.target.value)} style={{ ...selectStyle, width: 84, flexShrink: 0 }}>
                    {PHONE_CODES.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <input value={record.companyPhoneNumber} onChange={(e) => set("companyPhoneNumber", e.target.value)} style={{ ...inputStyle, flex: 1 }} />
                </div>
              </Field>
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: "#2C2C2A", marginBottom: 10 }}>Company address</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Country">
                <select value={record.companyCountry} onChange={(e) => set("companyCountry", e.target.value)} style={selectStyle}>
                  <option value="" disabled>- Select Country -</option>
                  {COUNTRIES.filter((c) => c).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Postal code">
                <input value={record.companyPostalCode} onChange={(e) => set("companyPostalCode", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Address">
                <input value={record.companyAddress} onChange={(e) => set("companyAddress", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Address 2">
                <input value={record.companyAddress2} onChange={(e) => set("companyAddress2", e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Unit no">
                <input value={record.companyUnitNo} onChange={(e) => set("companyUnitNo", e.target.value)} style={inputStyle} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardTitle>Other information</CardTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 18 }}>
              <Field label="Client type">
                <select value={record.clientType} onChange={(e) => set("clientType", e.target.value)} style={selectStyle}>
                  {CLIENT_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Marital status">
                <select value={record.maritalStatus} onChange={(e) => set("maritalStatus", e.target.value)} style={selectStyle}>
                  {MARITAL_STATUSES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Highest qualification">
                <select value={record.highestQualification} onChange={(e) => set("highestQualification", e.target.value)} style={selectStyle}>
                  {QUALIFICATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
            </div>

            <div style={{ marginBottom: 14 }}>
              <span style={labelStyle}>Spoken language proficiency</span>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {LANGUAGES.map((lang) => (
                  <CheckboxRow key={lang} checked={record.spokenLanguages.includes(lang)} onChange={() => toggleLanguage("spokenLanguages", lang)} label={lang} />
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <span style={labelStyle}>Written language proficiency</span>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {LANGUAGES.map((lang) => (
                  <CheckboxRow key={lang} checked={record.writtenLanguages.includes(lang)} onChange={() => toggleLanguage("writtenLanguages", lang)} label={lang} />
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 24, marginBottom: 18 }}>
              <CheckboxRow checked={record.smoker} onChange={() => set("smoker", !record.smoker)} label="Smoker" />
              <CheckboxRow checked={record.politicallyExposed} onChange={() => set("politicallyExposed", !record.politicallyExposed)} label="Politically exposed" />
            </div>

            <Field label="Notes">
              <textarea
                value={record.notes}
                onChange={(e) => set("notes", e.target.value)}
                rows={4}
                style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }}
              />
            </Field>
          </Card>
        </div>
      </div>
    </div>
  )
}