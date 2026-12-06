# Smart402 — Solana smart-money tracking over x402

**Smart402** is a pay-per-call API for AI agents that follows a curated set of
proven profitable Solana wallets — selected from on-chain evidence by a
published, reproducible method (never hand-picked, never bought from a list).

- **Live service:** https://smart.zero-orbit.online
- **OpenAPI (free):** https://smart.zero-orbit.online/openapi.json
- **Agent skill:** https://smart.zero-orbit.online/skill.md
- **Benchmark evidence:** https://smart.zero-orbit.online/benchmark/

## Endpoints (Base $0.02 · Solana $0.01 · Polygon $0.01 per call)

| Endpoint | Body | Returns |
|---|---|---|
| `POST /api/smart-money-feed` | `{limit?, minUsd?}` | The curated set's recent significant trades, newest first |
| `POST /api/wallet-score` | `{wallet}` | Any wallet's realized PnL (SOL + USD), win rate, round-trips, 0–100 score, open positions |
| `POST /api/token-smart-money` | `{token}` | Per-wallet + aggregate smart-set buys/sells/holdings for one token |
| `POST /api/smart-wallets` | `{}` | The curated set with its selection snapshot — **10 free calls/IP/day** |

POST with a JSON body and GET with query parameters are both supported on
every paid route. Payment is x402 (v1 + v2), USDC, scheme "exact",
settled on Base, Solana or Polygon via PayAI / Coinbase CDP — no
accounts, no API keys. A paid call that fails after settlement earns a
free single-use re-call credit for the identical request (24h).

## How the wallet set is curated

Seed tokens with real liquidity are scanned for recent buyers; candidates
are deep-dived with average-cost PnL accounting in SOL over their recent
swaps. A wallet enters the set only with ≥5 closed round-trips, win rate
≥0.55, net realized PnL > +2 SOL, ≥10 swaps, ≤80% of PnL from one token,
and a median trade ≥ $25. The current snapshot (2026-12-06) holds
**8 wallets** that passed every filter out of 148 deep-dived candidates —
the full method and funnel are published on the landing page and in the
service's curation document.

## Examples

- `examples/call.mjs` — one paid wallet-score call from Node (Base settlement)
- `examples/call.py` — the same from Python
- `samples/` — real outputs captured from the live service
- `llms.txt` — the full machine-readable service description

Smart-money data is on-chain data, not financial advice.
