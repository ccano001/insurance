"use client"

import { useState } from "react"
import { REMINDERS, TODOS } from "@/lib/insurance-data"
import { Card, CardTitle, Checkbox, IconBtn, Pill, Sidebar, Topbar } from "./ui"

const PRIORITY_COLOR: Record<string, string> = {
  high: "#A32D2D",
  medium: "#854F0B",
  low: "#3B6D11",
}

export function RemindersAndTodos() {
  const [todos, setTodos] = useState(TODOS.map((t) => ({ ...t })))

  function toggle(id: number) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  const openCount = todos.filter((t) => !t.done).length
  const overdueReminders = REMINDERS.filter((r) => r.status === "overdue").length

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#F1EFE8", overflow: "auto" }}>
        <Topbar crumb="Reminders & to-do">
          <IconBtn icon="bell" title="Notifications" badge={overdueReminders} />
        </Topbar>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 500, color: "#A32D2D" }}>{overdueReminders}</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>Overdue reminders</div>
            </Card>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 500, color: "#854F0B" }}>{openCount}</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>Open tasks</div>
            </Card>
            <Card style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 500, color: "#3B6D11" }}>{todos.length - openCount}</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>Completed tasks</div>
            </Card>
          </div>

          <Card>
            <CardTitle>Reminders</CardTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {REMINDERS.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 10px",
                    background: "#F1EFE8",
                    borderRadius: 7,
                    border: `0.5px solid ${r.status === "overdue" ? "#F09595" : "#D3D1C7"}`,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      background: r.status === "overdue" ? "#FCEBEB" : "#FAEEDA",
                      color: r.status === "overdue" ? "#A32D2D" : "#854F0B",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {r.type === "renewal" ? "↻" : "!"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{r.title}</div>
                    <div style={{ fontSize: 11, color: r.status === "overdue" ? "#A32D2D" : "#888780" }}>{r.due}</div>
                  </div>
                  <Pill status={r.status} label={r.status === "overdue" ? "Overdue" : "Upcoming"} />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle>To-do</CardTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {todos.map((t) => (
                <div
                  key={t.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    background: "#F1EFE8",
                    borderRadius: 7,
                    border: "0.5px solid #D3D1C7",
                    opacity: t.done ? 0.55 : 1,
                  }}
                >
                  <Checkbox checked={t.done} onChange={() => toggle(t.id)} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        textDecoration: t.done ? "line-through" : "none",
                      }}
                    >
                      {t.task}
                    </div>
                    <div style={{ fontSize: 11, color: "#888780" }}>Due {t.due}</div>
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 500,
                      color: PRIORITY_COLOR[t.priority],
                      textTransform: "capitalize",
                    }}
                  >
                    {t.priority}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
