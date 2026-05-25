import express from "express";
import { CHAINS } from "../config/chains.js";
import { triggerDeploy, pollDeployResult } from "../services/triggerService.js";

const router = express.Router();

// GET /api/chains — list all configured chains (for frontend to consume)
router.get("/chains", (_req, res) => {
  const chains = Object.entries(CHAINS).map(([key, cfg]) => ({
    key,
    displayName: cfg.displayName,
    deployChainId: cfg.deployChainId,
  }));
  res.json({ chains });
});

// POST /api/workflow/:chainKey/trigger
router.post("/:chainKey/trigger", async (req, res) => {
  const { chainKey } = req.params;

  if (!CHAINS[chainKey]) {
    return res.status(404).json({ success: false, message: `Unknown chain: ${chainKey}` });
  }

  try {
    const result = await triggerDeploy(chainKey);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error(`[TRIGGER:${chainKey}] Error:`, err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/workflow/:chainKey/poll
router.get("/:chainKey/poll", async (req, res) => {
  const { chainKey } = req.params;

  if (!CHAINS[chainKey]) {
    return res.status(404).json({ success: false, message: `Unknown chain: ${chainKey}` });
  }

  try {
    const result = await pollDeployResult(chainKey);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error(`[POLL:${chainKey}] Error:`, err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
