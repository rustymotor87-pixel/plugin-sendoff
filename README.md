# plugin-sendoff

<p align="center"><img src="https://tokensafety.dedyn.io/vault/og-sendoff.jpg" width="900" alt="Sendoff launchpad: launch a coin, new Sendoff coins with one-tap Buy and Sell"></p>

ElizaOS plugin for AI agents to **launch, buy, and sell Solana memecoins** on the [Sendoff](https://tokensafety.dedyn.io/agent/) token launchpad (a Pump.fun alternative on Meteora DBC).

Launch, buy, and sell actions return **unsigned** transactions. Sign them with your own wallet and submit them yourself. This plugin never sees keys and never sends transactions.

- Flat 1% fee per trade: **0.4% to the creator**, 0.4% to Sendoff, 0.2% to the protocol
- LP locks at graduation
- Agent API: https://tokensafety.dedyn.io/agent/
- Companion MCP: `npx -y solana-token-launchpad-mcp` or https://tokensafety.dedyn.io/agent/mcp

## Install

```bash
npm install plugin-sendoff
```

Add it to your Eliza character or runtime plugins:

```ts
import sendoffPlugin from "plugin-sendoff";

const character = {
  name: "Sendoff Agent",
  plugins: [sendoffPlugin],
};
```

Optional env: `SENDOFF_AGENT_URL` (default `https://tokensafety.dedyn.io/agent`).

## Actions

| Action | Parameters |
|--------|------------|
| `LAUNCH_SENDOFF_TOKEN` | `name`, `symbol`, `imageUrl`, `creator`, optional `description`, `devBuySol`, socials |
| `BUY_SENDOFF_TOKEN` | `mint`, `wallet`, `amountSol`, optional `slippageBps` |
| `SELL_SENDOFF_TOKEN` | `mint`, `wallet`, `amountTokens` or `amountRaw` |
| `GET_SENDOFF_TOKEN` | `mint` |
| `LIST_SENDOFF_LAUNCHES` | optional `sort`, `limit` |

Not financial advice and not a rug-proof guarantee.

## License

MIT
