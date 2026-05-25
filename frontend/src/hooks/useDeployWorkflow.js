import { useState, useRef } from "react";

const POLL_START_DELAY = 20_000;
const POLL_INTERVAL    = 10_000;
const POLL_TIMEOUT     = 180_000;

export const STATUS = {
  IDLE:    "idle",
  SENDING: "sending",
  WAITING: "waiting",
  SUCCESS: "success",
  ERROR:   "error",
};

export function useDeployWorkflow(chainKey) {
  const [status, setStatus]         = useState(STATUS.IDLE);
  const [message, setMessage]       = useState("");
  const [result, setResult]         = useState(null);
  const [countdown, setCountdown]   = useState(0);

  const pollRef      = useRef(null);
  const countdownRef = useRef(null);

  function clearTimers() {
    clearTimeout(pollRef.current);
    clearInterval(countdownRef.current);
  }

  function startCountdown(seconds) {
    setCountdown(seconds);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { clearInterval(countdownRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }

  async function pollForResult(deadline) {
    if (Date.now() > deadline) {
      setStatus(STATUS.ERROR);
      setMessage("Timed out waiting for contract deployment.");
      return;
    }
    try {
      const res  = await fetch(`/api/workflow/${chainKey}/poll`);
      const data = await res.json();
      if (data.deployed && data.chaincode_address) {
        setResult(data);
        setStatus(STATUS.SUCCESS);
        setMessage("Contract deployed successfully!");
        return;
      }
    } catch {
      // transient error — keep polling
    }
    pollRef.current = setTimeout(() => pollForResult(deadline), POLL_INTERVAL);
  }

  async function deploy() {
    if (status === STATUS.SENDING || status === STATUS.WAITING) return;

    clearTimers();
    setStatus(STATUS.SENDING);
    setMessage("Sending trigger transaction…");
    setResult(null);

    try {
      const res  = await fetch(`/api/workflow/${chainKey}/trigger`, { method: "POST" });
      const data = await res.json();

      if (!data.success) {
        setStatus(STATUS.ERROR);
        setMessage(data.message || "Transaction failed.");
        return;
      }

      setStatus(STATUS.WAITING);
      setMessage("Transaction sent! Waiting for deployment…");
      startCountdown(Math.round(POLL_START_DELAY / 1000));

      const deadline = Date.now() + POLL_TIMEOUT;
      pollRef.current = setTimeout(() => pollForResult(deadline), POLL_START_DELAY);
    } catch (err) {
      setStatus(STATUS.ERROR);
      setMessage("Network error: " + err.message);
    }
  }

  return { status, message, result, countdown, deploy };
}
