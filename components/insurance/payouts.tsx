"use client"

import { PAYOUT_POLICIES, PAYOUT_TIMELINE } from "@/lib/insurance-data"
import { Card, CardTitle, IconBtn, SimpleBarChart, Sidebar, Topbar } from "./ui"

export function Payouts() {
  const policy = PAYOUT_POLICIES[0]
  const nextPayout = policy.guaranteed + policy.nonGuaranteed
  const totalProjected = PAYOUT_TIMELINE.reduce((s, p) => s + p.guaranteed + p.nonGuaranteed, 0)

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Payouts">
          <IconBtn icon="heart" title="Family" />
          <IconBtn icon="print" title="Print" onClick={() => window.print()} />
          <IconBtn icon="share" title="Share" />
        </Topbar>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#888780" }}>Next payout</div>
              <div style={{ fontSize: 22, fontWeight: 500 }}>SGD {nextPayout.toLocaleString()}</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>{policy.nextDate}</div>
            </Card>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#888780" }}>Payout frequency</div>
              <div style={{ fontSize: 22, fontWeight: 500 }}>{policy.frequency}</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>Age {policy.startAge}–{policy.endAge}</div>
            </Card>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#888780" }}>Total projected</div>
              <div style={{ fontSize: 22, fontWeight: 500 }}>SGD {totalProjected.toLocaleString()}</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>Over policy term</div>
            </Card>
          </div>

          <Card>
            <CardTitle>Payout timeline</CardTitle>
            <div style={{ display: "flex", gap: 14, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#888780" }}>
                <div style={{ width: 12, height: 10, borderRadius: 2, background: "#185FA5" }} />
                Guaranteed
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#888780" }}>
                <div style={{ width: 12, height: 10, borderRadius: 2, background: "#97C459" }} />
                Non-guaranteed
              </div>
            </div>
            <SimpleBarChart
              data={PAYOUT_TIMELINE.map((p) => ({ age: p.age, guaranteed: p.guaranteed, nonGuaranteed: p.nonGuaranteed }))}
              xKey="age"
              series={[
                { key: "guaranteed", color: "#185FA5", label: "Guaranteed" },
                { key: "nonGuaranteed", color: "#97C459", label: "Non-guaranteed" },
              ]}
              height={200}
            />
          </Card>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "12px 14px", borderBottom: "0.5px solid #D3D1C7", fontSize: 13, fontWeight: 500 }}>
              Policies with payouts
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.6fr 1fr 1fr 1fr 1fr",
                padding: "8px 14px",
                background: "#F1EFE8",
                borderBottom: "0.5px solid #D3D1C7",
                gap: 10,
              }}
            >
              {["Policy", "Guaranteed", "Non-guaranteed", "Frequency", "Next payout"].map((h) => (
                <span key={h} style={{ fontSize: 11, fontWeight: 500, color: "#888780" }}>
                  {h}
                </span>
              ))}
            </div>
            {PAYOUT_POLICIES.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.6fr 1fr 1fr 1fr 1fr",
                  padding: "10px 14px",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 500 }}>
                  {p.name}
                  <div style={{ fontSize: 11, color: "#888780", fontWeight: 400 }}>{p.ref}</div>
                </div>
                <div style={{ fontSize: 12 }}>SGD {p.guaranteed.toLocaleString()}</div>
                <div style={{ fontSize: 12 }}>SGD {p.nonGuaranteed.toLocaleString()}</div>
                <div style={{ fontSize: 12 }}>{p.frequency}</div>
                <div style={{ fontSize: 12 }}>{p.nextDate}</div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  )
}
