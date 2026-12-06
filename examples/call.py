"""
Smart402 — minimal paid-call example (Python, Base settlement).

Makes ONE paid call to POST /api/wallet-score ($0.02 USDC on Base;
the same call is $0.01 settled on Solana or Polygon), using the
official x402 Python client. The payment is an EIP-3009
transferWithAuthorization signature — gasless for the payer: you need
USDC on Base, but no ETH for gas.

Setup:
  pip install x402 eth-account
  EVM_PRIVATE_KEY=0x<64 hex chars of a wallet holding USDC on Base> \
    python3 examples/call.py

The key is read from the environment only and never leaves this machine.

Other endpoints (Base $0.02 · Solana $0.01 · Polygon $0.01):
  /api/smart-money-feed   { limit, minUsd }   (both optional)
  /api/token-smart-money  { token }
  /api/smart-wallets      {}   (10 free calls/IP/day free trial)
"""

import asyncio
import os

from eth_account import Account
from x402 import x402Client
from x402.http.clients import x402HttpxClient
from x402.mechanisms.evm import EthAccountSigner
from x402.mechanisms.evm.exact.register import register_exact_evm_client

URL = "https://smart.zero-orbit.online/api/wallet-score"

# Read Ethereum's status bundle (settlement is on Base — independent).
BODY = { "wallet": "64aa2xMfzCZpjHD6WvkNtFEaqFmzaEEm5oHn9US7szyR" }


async def main() -> None:
    key = os.environ.get("EVM_PRIVATE_KEY")
    if not key:
        raise SystemExit(
            "Set EVM_PRIVATE_KEY to the 0x-prefixed private key of a wallet "
            "holding USDC on Base."
        )

    signer = EthAccountSigner(Account.from_key(key))
    client = x402Client()
    register_exact_evm_client(client, signer)

    async with x402HttpxClient(client) as http:
        resp = await http.post(URL, json=BODY)
        print(f"HTTP status: {resp.status_code}")
        print(resp.json())


if __name__ == "__main__":
    asyncio.run(main())
