import React from "react";
import WorkflowGrid from "./components/WorkflowGrid.jsx";

export default function App() {
  return (
    <div style={s.page}>
      <header style={s.header}>
        <h1 style={s.title}>Kwala Deploy POC</h1>
        <p style={s.subtitle}>Smart contract deployment across chains</p>
      </header>
      <main style={s.main}>
        <WorkflowGrid />
      </main>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    padding: "40px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 32,
  },
  header: { textAlign: "center" },
  title: {
    fontSize: 28,
    fontWeight: 700,
    color: "#f1f5f9",
    letterSpacing: "-0.02em",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
  },
  main: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
  },
};
