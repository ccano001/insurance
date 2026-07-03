"use client"

import { createContext, useContext, useState, ReactNode } from "react"

export type PolicyDetails = {
  Owner: string
  Insured: string
  "Effective date": string
  "Maturity date"?: string
  Expired?: string
  "Entry age": string
  Term: string
  "Premium amount": string
  "Premium amount original"?: string
  Frequency: string
  "Payment term": string
  "Payment mode": string
  "Premium total": string
  "Premium total original"?: string
  "Exchange rate"?: string
  "Rate date"?: string
  [key: string]: string | undefined
}

export type SumAssured = {
  Death?: number
  TPD?: number
  "Disability income"?: number
  "Early CI"?: number
  CI?: number
  PA?: number
  "H&S"?: number
  LTC?: number
}

export type RiderRecord = {
  id: number
  name: string
  category?: keyof SumAssured // undefined = a general rider (e.g. premium waiver) that doesn't add to a specific coverage total
  premium: string
  coverage: number
}

export type Policy = {
  id: number
  group: string
  insurer: string
  name: string
  ref: string
  type: string
  maturity: string
  premium: string
  status: string
  details: PolicyDetails
  sumAssured: SumAssured
  riders?: RiderRecord[]
}

// Seed data — same as the static data we've been using
const SEED_POLICIES: Policy[] = [
  { id: 1, group: "H&S", insurer: "AIA", name: "AIA HealthShield Gold Max A", ref: "05834", type: "Renewable", maturity: "15 Oct 2028", premium: "SGD 0.00 (Paid-up)", status: "active", sumAssured: { "H&S": 600000 }, details: { Owner: "Mark Lee", Insured: "Mark Lee", "Effective date": "16 Oct 2020", "Maturity date": "15 Oct 2028", "Entry age": "46 Years", Term: "Renewable", "Co-insurance": "10%", Deductible: "SGD 3,500", "Yearly limit": "SGD 600,000", "Premium amount": "SGD 0.00", Frequency: "Single", "Payment term": "Renewable", "Payment mode": "Cash (Giro)", "Premium total": "SGD 0.00" } },
  { id: 2, group: "Life", insurer: "SLife", name: "ELA 15", ref: "123456789", type: "Whole Life w/CI", maturity: "26 Apr 2071", premium: "SGD 2,345 / year", status: "active", sumAssured: { Death: 100000, TPD: 100000, CI: 100000 }, details: { Owner: "Mark Lee", Insured: "Christopher Lee", "Effective date": "27 Apr 2003", "Maturity date": "26 Apr 2071", "Entry age": "32 Years", Term: "15 Years", Death: "SGD 100,000", TPD: "SGD 100,000", CI: "SGD 100,000", "Premium amount": "SGD 2,345.00", Frequency: "Yearly", "Payment term": "15 Years", "Payment mode": "Cash (Giro)", "Premium total": "SGD 35,175.00" } },
  { id: 3, group: "Life", insurer: "Manu", name: "Manulife ReadyIncome", ref: "234567890", type: "Whole Life", maturity: "4 Jan 2075", premium: "SGD 10,000 / year", status: "active", sumAssured: {}, details: { Owner: "Mark Lee", Insured: "Mark Lee", "Effective date": "5 Jan 2016", "Maturity date": "4 Jan 2075", "Entry age": "41 Years", Term: "10 Years", "Payment term": "10 Years", Type: "Whole life", "Premium amount": "SGD 10,000.00", "Premium amount original": "USD 7,400.00", Frequency: "Yearly", "Payment mode": "Cash (Giro)", "Premium total": "SGD 100,000.00", "Premium total original": "USD 74,000.00", "Exchange rate": "1 USD = 1.3514 SGD", "Rate date": "5 Jan 2016" } },
  { id: 4, group: "Life", insurer: "Aviva", name: "Aviva MyProtector Term", ref: "012345", type: "Long Term Care", maturity: "19 Oct 2074", premium: "SGD 1,000,000 / year", status: "active", sumAssured: { LTC: 1000000 }, details: { Owner: "Mark Lee", Insured: "Christopher Lee", "Effective date": "20 Oct 2020", "Maturity date": "19 Oct 2074", "Entry age": "46 Years", Term: "Whole Life", "Payment term": "Whole Life", Type: "Long term care", "Premium amount": "SGD 1,000,000.00", "Premium amount original": "USD 740,000.00", Frequency: "Yearly", "Payment mode": "Cash (Giro)", "Premium total": "SGD 1,000,000.00", "Premium total original": "USD 740,000.00", "Exchange rate": "1 USD = 1.3514 SGD", "Rate date": "20 Oct 2020" } },
  { id: 5, group: "Life", insurer: "Aviva", name: "Aviva MyProtector Term", ref: "0127853", type: "Renewable", maturity: "19 Oct 2021", premium: "Lapsed — no premium", status: "lapsed", sumAssured: {}, details: { Owner: "Mark Lee", Insured: "Mark Lee", "Effective date": "20 Oct 2020", Expired: "19 Oct 2021", "Entry age": "46 Years", Term: "Renewable", "Payment term": "Renewable", Action: "Follow up with client", Type: "Long term care", "Premium amount": "SGD 0.00", Frequency: "Yearly", "Payment mode": "Cash (Giro)", "Premium total": "SGD 0.00" } },
]

type InsuranceStore = {
  policies: Policy[]
  addPolicy: (policy: Omit<Policy, "id">) => void
  updatePolicy: (id: number, updates: Partial<Policy>) => void
  removePolicy: (id: number) => void
}

const InsuranceContext = createContext<InsuranceStore | null>(null)

export function InsuranceProvider({ children }: { children: ReactNode }) {
  const [policies, setPolicies] = useState<Policy[]>(SEED_POLICIES)

  function addPolicy(policy: Omit<Policy, "id">) {
    setPolicies((prev) => [...prev, { ...policy, id: Date.now() }])
  }

  function updatePolicy(id: number, updates: Partial<Policy>) {
    setPolicies((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)))
  }

  function removePolicy(id: number) {
    setPolicies((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <InsuranceContext.Provider value={{ policies, addPolicy, updatePolicy, removePolicy }}>
      {children}
    </InsuranceContext.Provider>
  )
}

export function useInsurance() {
  const ctx = useContext(InsuranceContext)
  if (!ctx) throw new Error("useInsurance must be used inside InsuranceProvider")
  return ctx
}