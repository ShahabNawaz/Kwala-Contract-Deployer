import React, { useEffect, useState } from "react";
import WorkflowCard from "./WorkflowCard.jsx";
import { CHAIN_META } from "../config/chains.js";

export default function WorkflowGrid() {
  const [chains, setChains] = useState([]);
  const [error, setError]   = useState(null);

  useEffect(() => {
    fetch("/api/workflow/chains")
      .then((r) => r.json())
      .then((data) => setChains(data.chains ?? []))
      .catch(() => setError("Failed to load chains from backend."));
  }, []);

  if (error) {
    return <p style={{ color: "#ef4444", textAlign: "center" }}>{error}</p>;
  }

  if (chains.length === 0) {
    return <p style={{ color: "#64748b", textAlign: "center" }}>Loading chains…</p>;
  }

  return (
    <div style={s.grid}>
      {chains.map((chain) => {
        const meta = CHAIN_META[chain.key] ?? {
          displayName: chain.displayName,
          color: "#64748b",
          short: chain.key.toUpperCase().slice(0, 4),
        };
        return (
          <WorkflowCard
            key={chain.key}
            chainKey={chain.key}
            displayName={meta.displayName}
            color={meta.color}
            short={meta.short}
          />
        );
      })}
    </div>
  );
}

const s = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(560px, 1fr))",
    gap: 16,
    width: "100%",
    maxWidth: 1200,
  },
};
