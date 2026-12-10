# Smart402 — Solana smart-money tracking, pay per call via x402

Follow a curated set of proven profitable Solana wallets: their live
trade feed, any wallet's realized PnL + 0–100 score, and what the smart
set is buying, selling and holding in any token — one composed answer
per call, no accounts, no API keys.

The wallet set is **derived from on-chain evidence by a published
method** (`curation/METHOD.md`): seed tokens with real liquidity →
candidate wallets by traded volume → deep-dive average-cost PnL over
each candidate's recent swaps → hard floors (≥5 closed round-trips,
win rate ≥0.55, net realized PnL > +2 SOL, ≥10 swaps, ≤80% of PnL from
one token, median trade ≥$25). The dated dataset snapshot ships in the
repo (`curation/curated-wallets.json`) and on the server, so the set is
reproducible and auditable.

Rust (axum + tokio), single binary, no database. The payment stack is
the proven Radar402/RPC402 dual-stack, cloned: v1 `X-PAYMENT` body for
PayAI + v2 `PAYMENT-REQUIRED` header; Base v2 settles via Coinbase CDP
(per-request EdDSA JWT — the production CDP secret key is Ed25519) when
a CDP key is configured, else PayAI; Solana/Polygon v2 via PayAI. Same
payTo wallets as Radar402/RPC402. **GET-with-query and POST are both
supported on every paid route** (the PayAPI lesson, applied from day
one).

## Endpoints

All four settle on base / solana / polygon at **$0.02 / $0.01 / $0.01**
USDC per call. Unpaid calls return the 402 challenge (v1 body + v2
header). Input validation runs *before* payment verification, so a
malformed request is a 400, never a charge. A paid call that fails
after settlement (502) mints a single-use compensating credit for the
identical request, valid 24h.

| Endpoint | Body | Returns |
|---|---|---|
| `POST /api/smart-money-feed` | `{limit?, minUsd?}` | The curated set's recent priced swaps merged newest-first (wallet, side, token + symbol, amounts, USD value, timestamp, signature). Cached 120s. |
| `POST /api/wallet-score` | `{wallet}` | Any wallet's realized PnL (SOL + USD), win rate, closed round-trips, 0–100 score, top tokens by PnL, open positions with cost basis. Average-cost over the most recent 100 swaps. |
| `POST /api/token-smart-money` | `{token}` | Per curated wallet: buys/sells, SOL in/out, net flow, current holding; plus the set-wide aggregate. Cached 300s. |
| `POST /api/smart-wallets` | `{}` | The curated set with its selection snapshot (PnL, win rate, round-trips, score), best first. **Free trial: 10 free calls/IP/day.** |

PnL accounting, stated plainly: average-cost in SOL over the sampled
window, under the governing curation method (METHOD.md §4; see
SPEC.md). Sells of positions opened before the window are excluded
(no cost basis in the window); a round trip closes at <= 5% of its
peak quantity. Token-to-token swaps with no SOL/stable leg count as
activity but are excluded from PnL.
Score: PnL 40 (full at +50 SOL) + win rate 35 + activity 15 + recency
10; wallets with no closed round-trip cap at 55.

## Data sources & capacity

Helius enhanced transactions API first when `HELIUS_API_KEY` is set
(one call per wallet history); otherwise swap histories are
reconstructed from public Solana RPC (mainnet-beta + publicnode,
sampled at 40 txs). DexScreener provides prices and token metadata.
Live endpoints fan out per wallet involved and cache aggressively
(feed 120s, token view 300s, histories 120–600s): a cold token view
over the current 36-wallet set costs ~36 upstream calls. Built for agent-scale
query volume; poll the feed, not the token view.

## Verification

`benchmark/run_benchmark.py` independently recomputes wallet PnL,
scores, feed entries and token-view aggregates from raw
`getTransaction` data (a different extraction path from the product's
enhanced-transactions pipeline) and compares field-by-field with
counts. Results: `benchmark/RESULTS.md`, published at
https://smart.zero-orbit.online/benchmark/.

## Run

```
cargo build --release
PORT=3002 DEMO_MODE=1 ./target/release/smart402   # local demo (no payments)
node test.mjs                                     # 99-check suite
cargo test                                        # unit tests
```

Production deploy: `deploy/DEPLOY.md` (additive-only installer,
systemd unit, Caddy snippet, key provisioning from Radar402's env).

## Free token checks on Telegram

Prefer chat over API calls? [@ZeroOrbit402Bot](https://t.me/ZeroOrbit402Bot?start=gh_smart) carries the Smart402 smart-money view + the Radar402 safety verdict as a free Telegram bot — paste any Solana or EVM contract in DM, or [add the bot to your group](https://t.me/ZeroOrbit402Bot?startgroup) for in-chat checks and watch alerts. For groups, the group plan (1000 Stars ≈ $19.99 / 30 days) adds auto-scan of posted contracts, 1,000 checks/day and change alerts for liquidity pulled (≥50% drop), deployer selling, top holders dumping and mint/freeze authority changes.
