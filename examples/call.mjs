#!/usr/bin/env node
/**
 * Smart402 — minimal paid-call example (JavaScript, Base settlement).
 *
 * Makes ONE paid call to POST /api/wallet-score ($0.02 USDC on Base;
 * the same call is $0.01 settled on Solana or Polygon). The payment is
 * an EIP-3009 `transferWithAuthorization` signature — GASLESS for the
 * payer: you need USDC on Base, but no ETH for gas. The facilitator
 * submits the transaction and pays the network fee.
 *
 * Setup:
 *   npm i @x402/fetch @x402/evm viem
 *   EVM_PRIVATE_KEY=0x<64 hex chars of a wallet holding USDC on Base> \
 *     node examples/call.mjs
 *
 * The key is read from the environment only and never leaves this machine:
 * it signs the payment authorization locally; only the signature is sent.
 *
 * Other endpoints (Base $0.02 · Solana $0.01 · Polygon $0.01):
 *   /api/smart-money-feed   { limit, minUsd }   (both optional)
 *   /api/token-smart-money  { token }
 *   /api/smart-wallets      {}   (10 free calls/IP/day free trial)
 * This example registers only the Base (eip155:8453) scheme, so the client
 * can only ever select the Base accept.
 */

import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";

const ORIGIN = "https://smart.zero-orbit.online";
const PATH = "/api/wallet-score";
const BASE_CAIP2 = "eip155:8453";

// Score a curated smart-money wallet (settlement is on Base — independent of the data).
const BODY = { "wallet": "64aa2xMfzCZpjHD6WvkNtFEaqFmzaEEm5oHn9US7szyR" };

const key = process.env.EVM_PRIVATE_KEY;
if (!key) {
  console.error("Set EVM_PRIVATE_KEY to the 0x-prefixed private key of a wallet holding USDC on Base.");
  process.exit(1);
}
const account = privateKeyToAccount(key);
console.log(`Paying wallet: ${account.address}`);

const client = new x402Client();
client.register(BASE_CAIP2, new ExactEvmScheme(account));
const fetchWithPay = wrapFetchWithPayment(fetch, client);

const res = await fetchWithPay(ORIGIN + PATH, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(BODY),
});

console.log(`HTTP status: ${res.status}`);
console.log(JSON.stringify(await res.json(), null, 2));
