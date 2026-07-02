"use client"

import { createContext, useContext, useState, ReactNode } from "react"

export type ClientRecord = {
  id: number

  // Identity
  salutation: string
  fullName: string
  familyName: string
  preferredName: string
  contactGroups: string
  nationality: string
  permResident: boolean
  ethnicRace: string
  idNumber: string
  dateOfBirth: string // ISO yyyy-mm-dd, native <input type="date"> shape
  gender: "Female" | "Male" | ""
  email: string
  phoneCountryCode: string
  phoneNumber: string

  // Residential address
  resCountry: string
  resPostalCode: string
  resAddress: string
  resAddress2: string
  resUnitNo: string

  // Mailing address
  mailingSameAsResidential: boolean
  mailCountry: string
  mailPostalCode: string
  mailAddress: string
  mailAddress2: string
  mailUnitNo: string

  // Profession
  licenseNo: string
  licenseType: string
  companyName: string
  companyDesignation: string
  employmentStatus: string
  companyEmail: string
  companyPhoneCountryCode: string
  companyPhoneNumber: string
  companyCountry: string
  companyPostalCode: string
  companyAddress: string
  companyAddress2: string
  companyUnitNo: string

  // Other information
  clientType: string
  maritalStatus: string
  highestQualification: string
  spokenLanguages: string[]
  writtenLanguages: string[]
  smoker: boolean
  politicallyExposed: boolean
  notes: string
}

const SEED_CLIENTS: ClientRecord[] = [
  {
    id: 1,
    salutation: "N.A",
    fullName: "Mark Lee",
    familyName: "Lee",
    preferredName: "Mark",
    contactGroups: "family, office, team, neighbours",
    nationality: "",
    permResident: false,
    ethnicRace: "N.A",
    idNumber: "S1234567A",
    dateOfBirth: "1975-05-17",
    gender: "Male",
    email: "pwg002c@gmail.com",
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
    companyName: "financiallife Singapore Pte Ltd",
    companyDesignation: "Senior Financial Consultant",
    employmentStatus: "N.A",
    companyEmail: "marklee@manulife.com.sg",
    companyPhoneCountryCode: "+65",
    companyPhoneNumber: "",
    companyCountry: "Singapore",
    companyPostalCode: "079903",
    companyAddress: "10 Anson Road #27-18 International Plaza",
    companyAddress2: "",
    companyUnitNo: "",
    clientType: "N.A.",
    maritalStatus: "Single",
    highestQualification: "N.A",
    spokenLanguages: [],
    writtenLanguages: [],
    smoker: false,
    politicallyExposed: false,
    notes: "",
  },
]

type ClientStore = {
  clients: ClientRecord[]
  findByName: (name: string) => ClientRecord | undefined
  saveClient: (record: ClientRecord) => void
}

const ClientContext = createContext<ClientStore | null>(null)

export function ClientProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<ClientRecord[]>(SEED_CLIENTS)

  function findByName(name: string) {
    return clients.find((c) => c.fullName.toLowerCase() === name.toLowerCase())
  }

  function saveClient(record: ClientRecord) {
    setClients((prev) => {
      const exists = prev.some((c) => c.id === record.id)
      return exists ? prev.map((c) => (c.id === record.id ? record : c)) : [...prev, record]
    })
  }

  return (
    <ClientContext.Provider value={{ clients, findByName, saveClient }}>
      {children}
    </ClientContext.Provider>
  )
}

export function useClients() {
  const ctx = useContext(ClientContext)
  if (!ctx) throw new Error("useClients must be used inside ClientProvider")
  return ctx
}