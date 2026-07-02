"use client"

import { useState } from "react"
import { BtnSm, Card, CardTitle, Pill, Sidebar, Topbar } from "./ui"

export function ProposalBuilder() {
  const [sumAssured, setSumAssured] = useState(300000)
  const [premium, setPremium] = useState(4800)
  const scoreGain = Math.min(Math.round((sumAssured / 300000) * 25), 40)
  const newScore = Math.min(13 + scoreGain, 100)
  const saFmt =
    sumAssured >= 1000000
      ? `SGD ${(sumAssured / 1000000).toFixed(1)}M`
      : sumAssured >= 1000
        ? `SGD ${Math.round(sumAssured / 1000)}K`
        : `SGD ${sumAssured}`

  const formFields: { label: string; type: string; opts?: string[]; val?: string }[] = [
    { label: "Insurer", type: "select", opts: ["AIA Singapore", "Prudential", "Great Eastern", "Manulife", "Singlife"] },
    { label: "Product name", type: "text", val: "AIA Power Critical Cover" },
    { label: "Policy type", type: "select", opts: ["Whole life with CI", "Term CI", "Early CI rider"] },
    { label: "Payment term", type: "select", opts: ["20 years", "25 years", "Whole life"] },
  ]

  const sides = [
    {
      title: "Before this proposal",
      titleColor: "#888780",
      border: "#D3D1C7",
      rows: [
        ["Life / Death", "SGD 100K", "#2C2C2A"],
        ["H&S", "SGD 600K", "#2C2C2A"],
        ["TPD", "SGD 100K", "#2C2C2A"],
        ["Critical illness", "None", "#A32D2D"],
        ["Early CI", "None", "#A32D2D"],
      ],
    },
    {
      title: "After this proposal",
      titleColor: "#3B6D11",
      border: "#97C459",
      rows: [
        ["Life / Death", "SGD 100K", "#2C2C2A"],
        ["H&S", "SGD 600K", "#2C2C2A"],
        ["TPD", "SGD 100K", "#2C2C2A"],
        ["Critical illness", saFmt, "#3B6D11"],
        ["Early CI", "None", "#A32D2D"],
      ],
    },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="New proposal › Mark">
          <BtnSm>Save draft</BtnSm>
        </Topbar>
        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {[
              { label: "Gap identified", done: true },
              { label: "Build proposal", current: true },
              { label: "Export PDF", pending: true },
            ].map((s, i) => (
              <div key={s.label} style={{ display: "flex", alignItems: "center" }}>
                {i > 0 && <div style={{ width: 24, height: 1, background: "#D3D1C7" }} />}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    padding: "6px 14px",
                    borderRadius: 20,
                    color: s.done ? "#3B6D11" : s.current ? "#185FA5" : "#888780",
                    fontWeight: s.current || s.done ? 500 : 400,
                    background: s.current ? "#E6F1FB" : "transparent",
                  }}
                >
                  {s.done ? "✓" : s.current ? "✎" : "○"} {s.label}
                </div>
              </div>
            ))}
          </div>

          <Card>
            <CardTitle>Coverage gap being addressed</CardTitle>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                background: "#F1EFE8",
                borderRadius: 8,
                border: "0.5px solid #D3D1C7",
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: "#FCEBEB",
                  color: "#A32D2D",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                }}
              >
                ⚡
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Critical illness</div>
                <div style={{ fontSize: 11, color: "#888780" }}>
                  Mark currently has no CI coverage · Recommended: SGD 300,000–500,000
                </div>
              </div>
              <div style={{ marginLeft: "auto" }}>
                <Pill status="none" label="Not covered" />
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Proposed policy details</CardTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {formFields.map((f) => (
                <div key={f.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 11, color: "#888780", fontWeight: 500 }}>{f.label}</label>
                  {f.type === "select" ? (
                    <select
                      style={{
                        fontSize: 13,
                        padding: "7px 10px",
                        borderRadius: 6,
                        border: "0.5px solid #B4B2A9",
                        background: "#fff",
                        color: "#2C2C2A",
                        width: "100%",
                      }}
                    >
                      {f.opts!.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      defaultValue={f.val}
                      style={{
                        fontSize: 13,
                        padding: "7px 10px",
                        borderRadius: 6,
                        border: "0.5px solid #B4B2A9",
                        background: "#fff",
                        color: "#2C2C2A",
                        width: "100%",
                      }}
                    />
                  )}
                </div>
              ))}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 11, color: "#888780", fontWeight: 500 }}>Sum assured (SGD)</label>
                <input
                  type="number"
                  value={sumAssured}
                  onChange={(e) => setSumAssured(parseInt(e.target.value) || 0)}
                  style={{
                    fontSize: 13,
                    padding: "7px 10px",
                    borderRadius: 6,
                    border: "0.5px solid #B4B2A9",
                    background: "#fff",
                    color: "#2C2C2A",
                    width: "100%",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 11, color: "#888780", fontWeight: 500 }}>Annual premium (SGD)</label>
                <input
                  type="number"
                  value={premium}
                  onChange={(e) => setPremium(parseInt(e.target.value) || 0)}
                  style={{
                    fontSize: 13,
                    padding: "7px 10px",
                    borderRadius: 6,
                    border: "0.5px solid #B4B2A9",
                    background: "#fff",
                    color: "#2C2C2A",
                    width: "100%",
                  }}
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Before &amp; after comparison</CardTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "center" }}>
              {sides.map((side, i) => (
                <div
                  key={i === 1 ? "after" : "before"}
                  style={{
                    background: "#F1EFE8",
                    border: `0.5px solid ${side.border}`,
                    borderRadius: 8,
                    padding: 12,
                    gridColumn: i === 0 ? 1 : 3,
                  }}
                >
                  <div style={{ fontSize: 11, color: side.titleColor, fontWeight: 500, marginBottom: 8 }}>
                    {side.title}
                  </div>
                  {side.rows.map(([k, v, c]) => (
                    <div
                      key={k}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "5px 0",
                        borderBottom: "0.5px solid #D3D1C7",
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#5F5E5A" }}>{k}</span>
                      <span style={{ fontWeight: 500, color: c }}>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  color: "#185FA5",
                  gridColumn: 2,
                  gridRow: 1,
                }}
              >
                →
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-around",
                padding: 12,
                background: "#F1EFE8",
                borderRadius: 8,
                border: "0.5px solid #D3D1C7",
                marginTop: 12,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 500, color: "#A32D2D" }}>13</div>
                <div style={{ fontSize: 11, color: "#888780" }}>Current score</div>
              </div>
              <div style={{ fontSize: 22, color: "#3B6D11" }}>→</div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 500, color: "#854F0B" }}>{newScore}</div>
                <div style={{ fontSize: 11, color: "#888780" }}>Score with proposal</div>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "#3B6D11",
                  fontWeight: 500,
                  background: "#EAF3DE",
                  padding: "6px 12px",
                  borderRadius: 20,
                }}
              >
                +{newScore - 13} points
              </div>
            </div>
          </Card>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#888780" }}>
              Additional annual premium: <strong style={{ color: "#2C2C2A" }}>SGD {premium.toLocaleString()}</strong>
            </span>
            <BtnSm>Save draft</BtnSm>
            <button
              style={{
                background: "#3B6D11",
                color: "#fff",
                border: "none",
                fontSize: 13,
                padding: "9px 20px",
                borderRadius: 8,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontWeight: 500,
              }}
            >
              ⎘ Generate proposal PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
