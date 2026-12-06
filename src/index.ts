import type { Action, ActionResult, Plugin } from "@elizaos/core";

const DEFAULT_URL = "https://tokensafety.dedyn.io/agent";

function agentUrl(): string {
  return (process.env.SENDOFF_AGENT_URL ?? DEFAULT_URL).replace(/\/+$/, "");
}

async function sendoff(path: string, opts: { method?: string; body?: unknown } = {}): Promise<unknown> {
  const res = await fetch(`${agentUrl()}${path}`, {
    method: opts.method ?? "GET",
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  if (!res.ok) {
    const message =
      typeof data === "object" && data && "error" in data
        ? String((data as { error: unknown }).error)
        : `Sendoff Agent API error ${res.status}`;
    throw new Error(message);
  }
  return data;
}

function paramsOf(options: unknown): Record<string, unknown> {
  if (options && typeof options === "object") return options as Record<string, unknown>;
  return {};
}

function ok(data: unknown, extra: string): ActionResult {
  const text = `${typeof data === "string" ? data : JSON.stringify(data, null, 2)}\n\n${extra}`;
  return { success: true, text };
}

function fail(err: unknown): ActionResult {
  const message = err instanceof Error ? err.message : String(err);
  return { success: false, text: message };
}

const UNSIGNED =
  "This transaction is unsigned. Sign it with your own wallet and submit it yourself. This plugin never handles keys, never signs, and never sends.";

const launchSendoffToken: Action = {
  name: "LAUNCH_SENDOFF_TOKEN",
  description:
    "Build an UNSIGNED transaction to launch a Solana memecoin on the Sendoff token launchpad (a Pump.fun alternative). Requires name, symbol, imageUrl, and creator (wallet pubkey). Creators earn 0.6% of every trade; LP locks at graduation. Never signs or sends.",
  similes: ["launch sendoff token", "create sendoff memecoin", "launch solana launchpad token"],
  validate: async () => true,
  handler: async (_runtime, _message, _state, options) => {
    try {
      const p = paramsOf(options);
      const data = await sendoff("/launch", {
        method: "POST",
        body: {
          name: p.name,
          symbol: p.symbol,
          imageUrl: p.imageUrl,
          description: p.description,
          creator: p.creator,
          devBuySol: p.devBuySol ?? 0,
          twitter: p.twitter,
          telegram: p.telegram,
          website: p.website,
        },
      });
      return ok(data, UNSIGNED);
    } catch (err) {
      return fail(err);
    }
  },
};

const buySendoffToken: Action = {
  name: "BUY_SENDOFF_TOKEN",
  description:
    "Build an UNSIGNED transaction to buy a Solana memecoin on the Sendoff launchpad. Requires mint, wallet, and amountSol. Never signs or sends.",
  similes: ["buy sendoff token", "buy memecoin on sendoff"],
  validate: async () => true,
  handler: async (_runtime, _message, _state, options) => {
    try {
      const p = paramsOf(options);
      const data = await sendoff("/buy", { method: "POST", body: p });
      return ok(data, UNSIGNED);
    } catch (err) {
      return fail(err);
    }
  },
};

const sellSendoffToken: Action = {
  name: "SELL_SENDOFF_TOKEN",
  description:
    "Build an UNSIGNED transaction to sell a Solana memecoin on the Sendoff launchpad. Requires mint, wallet, and amountTokens or amountRaw. Never signs or sends.",
  similes: ["sell sendoff token", "sell memecoin on sendoff"],
  validate: async () => true,
  handler: async (_runtime, _message, _state, options) => {
    try {
      const p = paramsOf(options);
      const data = await sendoff("/sell", { method: "POST", body: p });
      return ok(data, UNSIGNED);
    } catch (err) {
      return fail(err);
    }
  },
};

const getSendoffToken: Action = {
  name: "GET_SENDOFF_TOKEN",
  description: "Get metadata and links for a Solana memecoin launched on the Sendoff launchpad.",
  similes: ["sendoff token info"],
  validate: async () => true,
  handler: async (_runtime, _message, _state, options) => {
    try {
      const p = paramsOf(options);
      const mint = String(p.mint ?? "");
      const data = await sendoff(`/token/${encodeURIComponent(mint)}`);
      return ok(data, "");
    } catch (err) {
      return fail(err);
    }
  },
};

const listSendoffLaunches: Action = {
  name: "LIST_SENDOFF_LAUNCHES",
  description: "List recent Solana memecoin launches on the Sendoff token launchpad.",
  similes: ["list sendoff launches", "recent sendoff tokens"],
  validate: async () => true,
  handler: async (_runtime, _message, _state, options) => {
    try {
      const p = paramsOf(options);
      const sort = String(p.sort ?? "new");
      const limit = Number(p.limit ?? 20);
      const data = await sendoff(`/launches?sort=${encodeURIComponent(sort)}&limit=${limit}`);
      return ok(data, "");
    } catch (err) {
      return fail(err);
    }
  },
};

export const sendoffPlugin: Plugin = {
  name: "plugin-sendoff",
  description:
    "Launch, buy, and sell Solana memecoins on the Sendoff token launchpad. Returns unsigned transactions only. Creators earn 0.6% of every trade; LP locks at graduation.",
  packageName: "plugin-sendoff",
  actions: [
    launchSendoffToken,
    buySendoffToken,
    sellSendoffToken,
    getSendoffToken,
    listSendoffLaunches,
  ],
};

export default sendoffPlugin;
