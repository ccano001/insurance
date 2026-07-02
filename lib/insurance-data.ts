// ─── Shared data ────────────────────────────────────────────────────────────

export const CLIENT = { name: "Mark Lee", age: 52, avatar: "M" }

// Each nav item optionally maps to a route. Items without an href are display-only.
export const NAV_ITEMS: {
  label: string
  href?: string
  badge?: string
  badgePro?: boolean
}[] = [
  { label: "Dashboard", href: "/" },
  { label: "Summary", href: "/summary", badge: "5" },
  { label: "Risk score", href: "/risk-score" },
  { label: "Proposal", href: "/proposal" },
  { label: "Payments", href: "/payments" },
  { label: "Payouts", href: "/payouts" },
  { label: "Cash value", href: "/cash-value" },
  { label: "Overview", href: "/" },
  { label: "Renewable", href: "/renewable" },
  { label: "KYC", href: "/kyc", badgePro: true },
  { label: "Reminder", href: "/reminder" },
  { label: "To do", href: "/reminder" },
]

export const COVERAGE_BARS = [
  { label: "Life / Death", pct: 92, rec: 80, amount: "SGD 100K", status: "covered" },
  { label: "Hospitalisation", pct: 85, rec: 60, amount: "SGD 600K", status: "covered" },
  { label: "TPD", pct: 20, rec: 60, amount: "SGD 100K", status: "under" },
  { label: "Critical illness", pct: 15, rec: 65, amount: "SGD 100K", status: "covered" },
  { label: "Early CI", pct: 2, rec: 50, amount: "None", status: "none" },
  { label: "Disability income", pct: 2, rec: 55, amount: "None", status: "none" },
  { label: "Long term care", pct: 2, rec: 45, amount: "None", status: "none" },
  { label: "Personal accident", pct: 2, rec: 40, amount: "None", status: "none" },
] as const

export const CATEGORIES: Record<
  string,
  { label: string; status: string; color: string; data: number[]; max: number }
> = {
  death: { label: "Death coverage", status: "lacking", color: "#E24B4A", data: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100], max: 150 },
  tpd: { label: "Total permanent disability", status: "lacking", color: "#E24B4A", data: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100], max: 150 },
  ltc: { label: "Long term care", status: "lacking", color: "#E24B4A", data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], max: 10 },
  dis: { label: "Disability income", status: "lacking", color: "#E24B4A", data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], max: 10 },
  eci: { label: "Early critical illness", status: "lacking", color: "#E24B4A", data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], max: 10 },
  ci: { label: "Critical illness", status: "lacking", color: "#E24B4A", data: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100], max: 150 },
  pa: { label: "Personal accident", status: "lacking", color: "#E24B4A", data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], max: 10 },
  hs: { label: "Hospital & Surgical", status: "optimal", color: "#639922", data: [600, 600, 600, 600, 600, 600, 600, 600, 600, 600], max: 1000 },
}

// Short display labels used in the compact coverage-timelines tile grid
export const SHORT_LABELS: Record<string, string> = {
  death: "Death",
  tpd: "TPD",
  ltc: "Long term care",
  dis: "Disability inc.",
  eci: "Early CI",
  ci: "Crit. illness",
  pa: "Pers. accident",
  hs: "H&S",
}

export const AGES = [29, 33, 37, 41, 45, 49, 53, 57, 61, 65]

type PolicyDetails = {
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

type SumAssured = {
  Death?: number
  TPD?: number
  "Disability income"?: number
  "Early CI"?: number
  CI?: number
  PA?: number
  "H&S"?: number
  LTC?: number
}

type Policy = {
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
}

export const POLICIES: Policy[] = [
  { id: 1, group: "H&S", insurer: "AIA", name: "AIA HealthShield Gold Max A", ref: "05834", type: "Renewable", maturity: "15 Oct 2028", premium: "SGD 0.00 (Paid-up)", status: "active", sumAssured: { "H&S": 600000 }, details: { Owner: "Cenisario Cano-Rosales", Insured: "University of North Carolina", "Effective date": "16 Oct 2020", "Maturity date": "15 Oct 2028", "Entry age": "46 Years", Term: "Renewable", "Co-insurance": "10%", Deductible: "SGD 3,500", "Yearly limit": "SGD 600,000", "Premium amount": "SGD 0.00", Frequency: "Single", "Payment term": "Renewable", "Payment mode": "Cash (Giro)", "Premium total": "SGD 0.00" } },
  { id: 2, group: "Life", insurer: "SLife", name: "ELA 15", ref: "123456789", type: "Whole Life w/CI", maturity: "26 Apr 2071", premium: "SGD 2,345 / year", status: "active", sumAssured: { Death: 100000, TPD: 100000, CI: 100000 }, details: { Owner: "Mark", Insured: "Lee", "Effective date": "27 Apr 2003", "Maturity date": "26 Apr 2071", "Entry age": "32 Years", Term: "15 Years", Death: "SGD 100,000", TPD: "SGD 100,000", CI: "SGD 100,000", "Premium amount": "SGD 2,345.00", Frequency: "Yearly", "Payment term": "15 Years", "Payment mode": "Cash (Giro)", "Premium total": "SGD 35,175.00" } },
  { id: 3, group: "Life", insurer: "Manu", name: "Manulife ReadyIncome", ref: "234567890", type: "Whole Life", maturity: "4 Jan 2075", premium: "SGD 10,000 / year", status: "active", sumAssured: {}, details: { Owner: "Mark", Insured: "Mark", "Effective date": "5 Jan 2016", "Maturity date": "4 Jan 2075", "Entry age": "41 Years", Term: "10 Years", "Payment term": "10 Years", Type: "Whole life", "Premium amount": "SGD 10,000.00", "Premium amount original": "USD 7,400.00", Frequency: "Yearly", "Payment mode": "Cash (Giro)", "Premium total": "SGD 100,000.00", "Premium total original": "USD 74,000.00", "Exchange rate": "1 USD = 1.3514 SGD", "Rate date": "5 Jan 2016" } },
  { id: 4, group: "Life", insurer: "Aviva", name: "Aviva MyProtector Term", ref: "012345", type: "Long Term Care", maturity: "19 Oct 2074", premium: "SGD 1,000,000 / year", status: "active", sumAssured: { LTC: 1000000 }, details: { Owner: "Mark", Insured: "Lee", "Effective date": "20 Oct 2020", "Maturity date": "19 Oct 2074", "Entry age": "46 Years", Term: "Whole Life", "Payment term": "Whole Life", Type: "Long term care", "Premium amount": "SGD 1,000,000.00", "Premium amount original": "USD 740,000.00", Frequency: "Yearly", "Payment mode": "Cash (Giro)", "Premium total": "SGD 1,000,000.00", "Premium total original": "USD 740,000.00", "Exchange rate": "1 USD = 1.3514 SGD", "Rate date": "20 Oct 2020" } },
  { id: 5, group: "Life", insurer: "Aviva", name: "Aviva MyProtector Term", ref: "0127853", type: "Renewable", maturity: "19 Oct 2021", premium: "Lapsed — no premium", status: "lapsed", sumAssured: {}, details: { Owner: "Mark", Insured: "Mark", "Effective date": "20 Oct 2020", Expired: "19 Oct 2021", "Entry age": "46 Years", Term: "Renewable", "Payment term": "Renewable", Action: "Follow up with client", Type: "Long term care", "Premium amount": "SGD 0.00", Frequency: "Yearly", "Payment mode": "Cash (Giro)", "Premium total": "SGD 0.00" } },
]

export const GAP_ROWS = [
  { cat: "Life / Death", icon: "❤", current: "SGD 100,000", rec: "SGD 80,000–150,000", status: "covered" },
  { cat: "Hospitalisation", icon: "🏥", current: "SGD 600,000", rec: "SGD 400,000–600,000", status: "covered" },
  { cat: "Disability & TPD", icon: "♿", current: "SGD 100,000", rec: "SGD 300,000–500,000", status: "under" },
  { cat: "Critical illness", icon: "⚡", current: "Not covered", rec: "SGD 300,000–500,000", status: "none" },
  { cat: "Early CI", icon: "⚡", current: "Not covered", rec: "SGD 150,000–300,000", status: "none" },
  { cat: "Disability income", icon: "👤", current: "Not covered", rec: "SGD 3,000–5,000/month", status: "none" },
  { cat: "Long term care", icon: "🕐", current: "Not covered", rec: "SGD 2,000–4,000/month", status: "none" },
  { cat: "Personal accident", icon: "🏃", current: "Not covered", rec: "SGD 100,000–200,000", status: "none" },
] as const

export const C: Record<string, { bg: string; border: string; text: string; label: string }> = {
  covered: { bg: "#EAF3DE", border: "#3B6D11", text: "#3B6D11", label: "✓ Covered" },
  under: { bg: "#FAEEDA", border: "#854F0B", text: "#854F0B", label: "~ Underinsured" },
  none: { bg: "#FCEBEB", border: "#A32D2D", text: "#A32D2D", label: "✕ Not covered" },
  optimal: { bg: "#EAF3DE", border: "#3B6D11", text: "#3B6D11", label: "Optimal" },
  lacking: { bg: "#FCEBEB", border: "#A32D2D", text: "#A32D2D", label: "Lacking" },
  active: { bg: "#EAF3DE", border: "#3B6D11", text: "#3B6D11", label: "Active" },
  lapsed: { bg: "#FCEBEB", border: "#A32D2D", text: "#A32D2D", label: "Lapsed" },
  pending: { bg: "#FAEEDA", border: "#854F0B", text: "#854F0B", label: "Pending" },
  done: { bg: "#EAF3DE", border: "#3B6D11", text: "#3B6D11", label: "Done" },
  overdue: { bg: "#FCEBEB", border: "#A32D2D", text: "#A32D2D", label: "Overdue" },
}

export const SUM_ASSURED_CATS: (keyof SumAssured)[] = [
  "Death", "TPD", "Disability income", "Early CI", "CI", "PA", "H&S", "LTC"
]

// ─── Payments ───────────────────────────────────────────────────────────────

export const PAYMENT_METHODS = [
  { method: "Cash (Giro)", amount: 13345, color: "#185FA5" },
  { method: "CPF Ordinary Account", amount: 0, color: "#3B6D11" },
  { method: "CPF Special Account", amount: 0, color: "#854F0B" },
  { method: "CPF Medisave", amount: 0, color: "#993C1D" },
  { method: "Supplementary Retirement Scheme", amount: 0, color: "#3C3489" },
] as const

export const PAYMENT_ROWS = [
  { id: 1, policy: "AIA HealthShield Gold Max A", insurer: "AIA", type: "Regular", amount: 0, method: "Cash (Giro)", date: "16 Oct 2026", status: "done" },
  { id: 2, policy: "ELA 15", insurer: "SLife", type: "Regular", amount: 2345, method: "Cash (Giro)", date: "27 Apr 2026", status: "done" },
  { id: 3, policy: "Manulife ReadyIncome", insurer: "Manu", type: "Regular", amount: 10000, method: "Cash (Giro)", date: "5 Jan 2026", status: "done" },
  { id: 4, policy: "Aviva MyProtector Term", insurer: "Aviva", type: "Regular", amount: 1000000, method: "Cash (Giro)", date: "20 Oct 2026", status: "pending" },
  { id: 5, policy: "Aviva MyProtector Term (lapsed)", insurer: "Aviva", type: "Renewal", amount: 0, method: "Cash (Giro)", date: "19 Oct 2021", status: "overdue" },
] as const

export const PAYMENT_TOTAL = PAYMENT_ROWS.reduce((sum, r) => sum + r.amount, 0)

// ─── Payouts ────────────────────────────────────────────────────────────────

export const PAYOUT_POLICIES = [
  {
    id: 1,
    name: "Manulife ReadyIncome",
    ref: "#234567890",
    guaranteed: 4500,
    nonGuaranteed: 800,
    frequency: "Yearly",
    nextDate: "5 Jan 2027",
    startAge: 52,
    endAge: 97,
  },
] as const

export const PAYOUT_TIMELINE = [52, 55, 58, 61, 64, 67, 70, 73, 76, 79, 82, 85, 88, 91, 94, 97].map((age) => ({
  age,
  guaranteed: 4500,
  nonGuaranteed: 800,
}))

// ─── Cash value ─────────────────────────────────────────────────────────────

export const CASH_VALUE_POLICIES = [
  { id: 1, name: "ELA 15", ref: "#123456789", currentValue: 38450, loanAmount: 0, loanBalance: 0, currency: "SGD" },
] as const

export const CASH_VALUE_TIMELINE = [43, 44, 45, 46, 47, 48, 49, 50, 51].map((age, i) => ({
  age,
  value: 18000 + i * 2500,
}))

// ─── KYC ────────────────────────────────────────────────────────────────────

export const KYC_PROFILE = {
  completedDate: "12 Mar 2026",
  riskProfile: "Moderate",
  investmentHorizon: "10–15 years",
  monthlyIncome: 9500,
  monthlyExpenses: 4200,
  netWorth: 620000,
  employmentStatus: "Employed",
  occupation: "Operations Director",
  maritalStatus: "Married",
  numberOfDependents: 2,
  financialGoals: ["Retirement planning", "Children's education", "Wealth accumulation"],
  existingDebts: [
    { type: "Home loan", amount: 380000, monthlyPayment: 1850 },
    { type: "Car loan", amount: 22000, monthlyPayment: 620 },
  ],
}

export const KYC_SECTIONS = [
  { title: "Personal & financial profile", status: "complete" },
  { title: "Risk tolerance assessment", status: "complete" },
  { title: "Investment objectives", status: "complete" },
  { title: "Existing financial commitments", status: "complete" },
  { title: "Health & lifestyle disclosure", status: "incomplete" },
] as const

// ─── Reminders & to-do ──────────────────────────────────────────────────────

export const REMINDERS = [
  { id: 1, title: "Aviva MyProtector Term renewal follow-up", due: "Overdue since 19 Oct 2021", status: "overdue", type: "renewal" },
  { id: 2, title: "AIA HealthShield Gold Max A renewal", due: "15 Oct 2028", status: "pending", type: "renewal" },
  { id: 3, title: "Annual KYC review due", due: "12 Mar 2027", status: "pending", type: "kyc" },
] as const

export const TODOS = [
  { id: 1, task: "Call Mark re: lapsed Aviva policy", due: "Today", done: false, priority: "high" },
  { id: 2, task: "Prepare Critical Illness proposal", due: "Tomorrow", done: false, priority: "high" },
  { id: 3, task: "Send AIA HealthShield e-statement", due: "3 Jul 2026", done: false, priority: "low" },
  { id: 4, task: "Update KYC health disclosure", due: "10 Jul 2026", done: false, priority: "medium" },
  { id: 5, task: "Confirm beneficiary details with Mark", due: "28 Jun 2026", done: true, priority: "medium" },
]