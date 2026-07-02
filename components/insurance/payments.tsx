"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PAYMENT_METHODS, PAYMENT_ROWS, PAYMENT_TOTAL } from "@/lib/insurance-data"
import { BtnSm, Card, CardTitle, IconBtn, Pill, Sidebar, Topbar } from "./ui"

export function Payments() {
  const router = useRouter()
  const [year, setYear] = useState("2026")

  const cashTotal = PAYMENT_METHODS.find((m) => m.method === "Cash (Giro)")?.amount ?? 0
  const cpfTotal = PAYMENT_METHODS.filter((m) => m.method.startsWith("CPF")).reduce((s, m) => s + m.amount, 0)

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Payments">
          <IconBtn icon="heart" title="Family" />
          <IconBtn icon="print" title="Print" onClick={() => window.print()} />
          <IconBtn icon="share" title="Share" />
        </Topbar>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <CardTitle>
                <span style={{ marginBottom: 0 }}>Payment summary</span>
              </CardTitle>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                style={{
                  fontSize: 12,
                  padding: "5px 10px",
                  borderRadius: 6,
                  border: "0.5px solid #B4B2A9",
                  background: "#fff",
                  color: "#2C2C2A",
                }}
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 16 }}>
              <div style={{ background: "#F1EFE8", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, color: "#888780" }}>Total premiums ({year})</div>
                <div style={{ fontSize: 20, fontWeight: 500 }}>SGD {PAYMENT_TOTAL.toLocaleString()}</div>
              </div>
              <div style={{ background: "#F1EFE8", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, color: "#888780" }}>Paid in cash</div>
                <div style={{ fontSize: 20, fontWeight: 500 }}>SGD {cashTotal.toLocaleString()}</div>
              </div>
              <div style={{ background: "#F1EFE8", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ fontSize: 11, color: "#888780" }}>Paid via CPF</div>
                <div style={{ fontSize: 20, fontWeight: 500 }}>SGD {cpfTotal.toLocaleString()}</div>
              </div>
            </div>

            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8, color: "#5F5E5A" }}>By payment method</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {PAYMENT_METHODS.filter((m) => m.amount > 0).map((m) => {
                const pct = PAYMENT_TOTAL > 0 ? (m.amount / PAYMENT_TOTAL) * 100 : 0
                return (
                  <div key={m.method} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 150, fontSize: 11, color: "#5F5E5A" }}>{m.method}</div>
                    <div style={{ flex: 1, background: "#F1EFE8", borderRadius: 3, height: 12, position: "relative" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: m.color, borderRadius: 3 }} />
                    </div>
                    <div style={{ fontSize: 11, width: 90, textAlign: "right", color: "#2C2C2A" }}>
                      SGD {m.amount.toLocaleString()}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "12px 14px", borderBottom: "0.5px solid #D3D1C7", fontSize: 13, fontWeight: 500 }}>
              All payments ({year})
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.6fr 0.7fr 0.9fr 1fr 0.9fr 0.8fr",
                padding: "8px 14px",
                background: "#F1EFE8",
                borderBottom: "0.5px solid #D3D1C7",
                gap: 10,
              }}
            >
              {["Policy", "Type", "Amount", "Method", "Date", "Status"].map((h) => (
                <span key={h} style={{ fontSize: 11, fontWeight: 500, color: "#888780" }}>
                  {h}
                </span>
              ))}
            </div>
            {PAYMENT_ROWS.map((r) => (
              <div
                key={r.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.6fr 0.7fr 0.9fr 1fr 0.9fr 0.8fr",
                  padding: "10px 14px",
                  borderBottom: "0.5px solid #D3D1C7",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 500 }}>{r.policy}</div>
                <div style={{ fontSize: 12, color: "#5F5E5A" }}>{r.type}</div>
                <div style={{ fontSize: 12, color: r.amount === 0 ? "#888780" : "#2C2C2A" }}>
                  {r.amount === 0 ? "SGD 0.00" : `SGD ${r.amount.toLocaleString()}`}
                </div>
                <div style={{ fontSize: 12, color: "#5F5E5A" }}>{r.method}</div>
                <div style={{ fontSize: 12, color: r.status === "overdue" ? "#A32D2D" : "#5F5E5A" }}>{r.date}</div>
                <Pill status={r.status} />
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  )
}
