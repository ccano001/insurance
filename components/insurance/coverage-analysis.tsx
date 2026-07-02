"use client"

import { useRouter } from "next/navigation"
import { GAP_ROWS } from "@/lib/insurance-data"
import { BtnPrimary, Card, CardTitle, Pill, Sidebar, Topbar } from "./ui"

export function CoverageAnalysis() {
  const router = useRouter()
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Coverage analysis">
          <BtnPrimary onClick={() => router.push("/proposal")}>Create proposals for all gaps ↗</BtnPrimary>
        </Topbar>
        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
            {[
              { n: 2, c: "#3B6D11", l: "Categories met" },
              { n: 1, c: "#854F0B", l: "Underinsured" },
              { n: 5, c: "#A32D2D", l: "Not covered" },
              { n: "13", c: "#A32D2D", l: "Risk score /100" },
            ].map((s) => (
              <Card key={s.l} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 500, color: s.c }}>{s.n}</div>
                <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>{s.l}</div>
              </Card>
            ))}
          </div>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "160px 1fr 1fr 110px 120px",
                padding: "9px 14px",
                background: "#F1EFE8",
                borderBottom: "0.5px solid #D3D1C7",
                gap: 12,
              }}
            >
              {["Category", "Mark currently has", "Recommended for age 52", "Status", "Action"].map((h) => (
                <span key={h} style={{ fontSize: 11, fontWeight: 500, color: "#888780" }}>
                  {h}
                </span>
              ))}
            </div>
            {GAP_ROWS.map((r) => (
              <div
                key={r.cat}
                style={{
                  display: "grid",
                  gridTemplateColumns: "160px 1fr 1fr 110px 120px",
                  padding: "11px 14px",
                  borderBottom: "0.5px solid #D3D1C7",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      background: r.status === "covered" ? "#EAF3DE" : r.status === "under" ? "#FAEEDA" : "#FCEBEB",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {r.icon}
                  </div>
                  {r.cat}
                </div>
                <div style={{ fontSize: 13, color: r.status === "none" ? "#888780" : "#2C2C2A" }}>{r.current}</div>
                <div style={{ fontSize: 13, color: "#5F5E5A" }}>{r.rec}</div>
                <Pill status={r.status} />
                {r.status === "covered" ? (
                  <span style={{ fontSize: 11, color: "#3B6D11" }}>✓ Met</span>
                ) : (
                  <button
                    onClick={() => router.push("/proposal")}
                    style={{
                      fontSize: 11,
                      padding: "4px 10px",
                      borderRadius: 6,
                      border: "0.5px solid #185FA5",
                      background: "#E6F1FB",
                      color: "#185FA5",
                      cursor: "pointer",
                    }}
                  >
                    {r.status === "under" ? "Top up ↗" : "Propose ↗"}
                  </button>
                )}
              </div>
            ))}
          </Card>

          <Card>
            <CardTitle>Summary for Mark</CardTitle>
            <p style={{ fontSize: 12, color: "#5F5E5A", lineHeight: 1.7 }}>
              Mark (age 52) has adequate life and hospitalisation coverage but is significantly underinsured across 5
              other categories. His most urgent gaps are Critical Illness and Early CI — at his age, the likelihood of a
              CI event increases substantially and no coverage exists. His Disability &amp; TPD cover of SGD 100,000
              falls well short of the recommended SGD 300,000–500,000. Long Term Care and Personal Accident coverage are
              absent entirely, which represents meaningful financial risk as he approaches retirement age.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
