import React from "react";
import { useDeployWorkflow, STATUS } from "../hooks/useDeployWorkflow.js";

const STATUS_COLOR = {
  [STATUS.SENDING]: { bg: "#1e3a5f", border: "#3b82f6", dot: "#3b82f6" },
  [STATUS.WAITING]: { bg: "#1c3347", border: "#60a5fa", dot: "#60a5fa" },
  [STATUS.SUCCESS]: { bg: "#14332a", border: "#22c55e", dot: "#22c55e" },
  [STATUS.ERROR]:   { bg: "#3b1515", border: "#ef4444", dot: "#ef4444" },
};

export default function WorkflowCard({ chainKey, displayName, color, short }) {
  const { status, message, result, countdown, deploy } = useDeployWorkflow(chainKey);

  const canDeploy = status === STATUS.IDLE || status === STATUS.SUCCESS || status === STATUS.ERROR;
  const isActive  = status === STATUS.SENDING || status === STATUS.WAITING;
  const colors    = STATUS_COLOR[status];

  return (
    <div style={s.card}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.chainBadge(color)}>{short}</div>
        <div style={s.titleBlock}>
          <p style={s.label}>Workflow</p>
          <h3 style={s.name}>{displayName}</h3>
        </div>
        <button
          onClick={deploy}
          disabled={!canDeploy}
          style={{ ...s.btn, ...(canDeploy ? s.btnActive : s.btnDisabled) }}
        >
          {status === STATUS.SENDING ? "Sending…"
           : status === STATUS.WAITING ? "Deploying…"
           : "Deploy Smart Contract"}
        </button>
      </div>

      {/* Status bar */}
      {status !== STATUS.IDLE && (
        <div style={{ ...s.statusBar, background: colors.bg, borderColor: colors.border }}>
          <span style={{ ...s.dot, background: colors.dot, animation: isActive ? "pulse 1.2s infinite" : "none" }} />
          <span style={s.statusMsg}>{message}</span>
          {status === STATUS.WAITING && countdown > 0 && (
            <span style={s.countdown}>polling in {countdown}s</span>
          )}
        </div>
      )}

      {/* Result */}
      {status === STATUS.SUCCESS && result && (
        <div style={s.result}>
          <InfoRow label="Deployed Address" value={result.chaincode_address} mono green />
          <InfoRow label="Tx Hash"          value={result.txhash}            mono />
          <div style={s.resultMeta}>
            <InfoRow label="Chain ID"       value={result.chain_id} />
            <InfoRow label="Exec Time"      value={`${result.execution_time}s`} />
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, mono, green }) {
  return (
    <div style={s.row}>
      <span style={s.rowLabel}>{label}</span>
      <span style={{ ...s.rowValue, ...(mono ? s.mono : {}), ...(green ? s.green : {}) }}>
        {value}
      </span>
    </div>
  );
}

const s = {
  card: {
    background: "#1a1d27",
    border: "1px solid #2d3148",
    borderRadius: 14,
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  chainBadge: (color) => ({
    width: 44,
    height: 44,
    borderRadius: 10,
    background: color + "22",
    border: `1px solid ${color}55`,
    color: color,
    fontWeight: 700,
    fontSize: 11,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    letterSpacing: "0.05em",
  }),
  titleBlock: { flex: 1, minWidth: 0 },
  label: {
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#64748b",
    marginBottom: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: 600,
    color: "#f1f5f9",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  btn: {
    padding: "9px 16px",
    borderRadius: 8,
    border: "none",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  btnActive: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
  },
  btnDisabled: {
    background: "#2d3148",
    color: "#475569",
    cursor: "not-allowed",
  },
  statusBar: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid",
    fontSize: 12,
    color: "#cbd5e1",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    flexShrink: 0,
  },
  statusMsg: { flex: 1 },
  countdown: {
    fontSize: 11,
    color: "#94a3b8",
    flexShrink: 0,
  },
  result: {
    background: "#0f1117",
    border: "1px solid #22c55e33",
    borderRadius: 10,
    padding: "14px 16px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  resultMeta: {
    display: "flex",
    gap: 24,
  },
  row: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  rowLabel: {
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#64748b",
  },
  rowValue: {
    fontSize: 12,
    color: "#e2e8f0",
    wordBreak: "break-all",
  },
  mono: {
    fontFamily: "monospace",
    fontSize: 11,
  },
  green: {
    color: "#86efac",
    fontWeight: 600,
  },
};
