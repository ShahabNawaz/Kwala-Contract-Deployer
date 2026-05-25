import { getChainConfig, getPollUrl } from "../config/chains.js";

export async function triggerDeploy(chainKey) {
  const chain = getChainConfig(chainKey);
  const timestamp = Date.now();

  const TRANSACTION_API_URL = process.env.TRANSACTION_SERVICE_API_URL;
  const BACKEND_WALLET      = process.env.BACKEND_WALLET;

  console.log(`[TRIGGER:${chainKey}] Sending tx contract=${chain.triggerContract} chainId=${chain.triggerChainId}`);

  const response = await fetch(`${TRANSACTION_API_URL}/sendTransaction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chainId: chain.triggerChainId,
      contractAddress: chain.triggerContract,
      functionSignature: chain.triggerFunction,
      backendWallet: BACKEND_WALLET,
      args: [timestamp.toString()],
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Transaction API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const queueId = data.queueId ?? data.queue_id ?? null;

  console.log(`[TRIGGER:${chainKey}] Queued queue_id=${queueId}`);
  return { queueId, timestamp };
}

export async function pollDeployResult(chainKey) {
  const pollUrl = getPollUrl(chainKey);

  const response = await fetch(pollUrl, {
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Kwala API error: ${response.status}`);
  }

  const data = await response.json();
  const logs = data.action_logs ?? [];

  if (logs.length === 0) return { deployed: false };

  const latest = logs.sort((a, b) => b.id - a.id)[0];
  return {
    deployed: true,
    chaincode_address: latest.chaincode_address,
    txhash: latest.txhash,
    chain_id: latest.chain_id,
    execution_time: latest.execution_time,
    created_at: latest.created_at,
  };
}
