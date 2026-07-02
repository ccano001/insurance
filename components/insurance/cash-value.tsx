"use client"

import { CASH_VALUE_POLICIES, CASH_VALUE_TIMELINE } from "@/lib/insurance-data"
import { Card, CardTitle, IconBtn, SimpleBarChart, Sidebar, Topbar } from "./ui"

export function CashValue() {
  const totalValue = CASH_VALUE_POLICIES.reduce((s, p) => s + p.currentValue, 0)
  const totalLoans = CASH_VALUE_POLICIES.reduce((s, p) => s + p.loanBalance, 0)

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Cash value">
          <IconBtn icon="heart" title="Family" />
          <IconBtn icon="print" title="Print" onClick={() => window.print()} />
          <IconBtn icon="share" title="Share" />
        </Topbar>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#888780" }}>Total cash value</div>
              <div style={{ fontSize: 22, fontWeight: 500 }}>SGD {totalValue.toLocaleString()}</div>
            </Card>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#888780" }}>Outstanding loans</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: totalLoans > 0 ? "#A32D2D" : "#2C2C2A" }}>
                SGD {totalLoans.toLocaleString()}
              </div>
            </Card>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#888780" }}>Net surrender value</div>
              <div style={{ fontSize: 22, fontWeight: 500 }}>SGD {(totalValue - totalLoans).toLocaleString()}</div>
            </Card>
          </div>

          <Card>
            <CardTitle>Cash value over time</CardTitle>
            <SimpleBarChart
              data={CASH_VALUE_TIMELINE.map((p) => ({ age: p.age, value: p.value }))}
              xKey="age"
              series={[{ key: "value", color: "#185FA5", label: "Cash value" }]}
              height={200}
            />
          </Card>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "12px 14px", borderBottom: "0.5px solid #D3D1C7", fontSize: 13, fontWeight: 500 }}>
              Policies with cash value
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.6fr 1fr 1fr 1fr",
                padding: "8px 14px",
                background: "#F1EFE8",
                borderBottom: "0.5px solid #D3D1C7",
                gap: 10,
              }}
            >
              {["Policy", "Current value", "Loan amount", "Loan balance"].map((h) => (
                <span key={h} style={{ fontSize: 11, fontWeight: 500, color: "#888780" }}>
                  {h}
                </span>
              ))}
            </div>
            {CASH_VALUE_POLICIES.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.6fr 1fr 1fr 1fr",
                  padding: "10px 14px",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 500 }}>
                  {p.name}
                  <div style={{ fontSize: 11, color: "#888780", fontWeight: 400 }}>{p.ref}</div>
                </div>
                <div style={{ fontSize: 12 }}>
                  {p.currency} {p.currentValue.toLocaleString()}
                </div>
                <div style={{ fontSize: 12, color: p.loanAmount > 0 ? "#A32D2D" : "#888780" }}>
                  {p.loanAmount > 0 ? `${p.currency} ${p.loanAmount.toLocaleString()}` : "None"}
                </div>
                <div style={{ fontSize: 12, color: p.loanBalance > 0 ? "#A32D2D" : "#888780" }}>
                  {p.loanBalance > 0 ? `${p.currency} ${p.loanBalance.toLocaleString()}` : "None"}
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  )
}
