import { InsuranceProvider } from "@/lib/insurance-store"
import { ReactNode } from "react"

export default function InsuranceLayout({ children }: { children: ReactNode }) {
  return <InsuranceProvider>{children}</InsuranceProvider>
}
