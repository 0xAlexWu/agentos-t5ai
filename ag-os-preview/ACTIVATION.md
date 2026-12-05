# Activation and wallet integration

The setup assistant uses a white background, black typography, simple monochrome icons, grouped pale-gray options and a fixed bottom action. Each step is a separate screen.

The browser preview now starts with Welcome → Language → Connectivity → Device security → Wallet → Chat → Ready. Once activated, reload/restart requires the unlock password. Five idle minutes lock the preview and disconnect the browser wallet. Home/app shortcuts cannot skip activation.

## Implemented

- Activation UI fits the existing portrait display and uses English by default. Simplified Chinese is available for activation screens; application screens remain English.
- Activation profile is encrypted in browser localStorage using Web Crypto AES-256-GCM, random 16-byte salt, random 12-byte IV per write, PBKDF2-SHA256 with 600,000 iterations, and an authenticated record identifier. Password is not stored; non-extractable CryptoKey remains in memory only until lock/reload.
- Encryption protects activation preferences and the remembered public address. It is not disk encryption, firmware encryption, secure boot, or an audited wallet keystore. Same-origin script execution can access unlocked state; clearing browser storage removes activation. The UI is not a tamper-resistant device security boundary.
- Wallet creation links to INJ Pass `/passkey-create`; a wallet is only shown as connected after real authorization through the supplied connector. No local private key is created or persisted by AgentOS.
- INJ Pass SDK source and generated JavaScript are in `vendor/injpass`. It verifies message origin/source using the supplied SDK. Production INJ Pass must explicitly allow the exact AgentOS origin (including localhost port), otherwise connections fail. Registration and successful end-to-end authorization have not been verified.
- Connected wallet uses real mainnet RPC reads (chain ID checked to be 1776) for native INJ, displays its real public address, provides copy and a real explorer link. No demo balances/history are used on these pages. Live network reads have not been tested against a user's authorized wallet.
- Send stays disabled: supplied `INJPASS_CONNECTED` includes address/name/type but no signing chain. The SDK's configured `eth_chainId` is not a wallet attestation. Host protocol must return and enforce the actual chain before AgentOS can safely submit transactions. The current button opens INJ Pass, where users can send directly.
- Chat is an external INJ Pass entry, not a locally authenticated Chat client. Local password is never transmitted to it.

## Hardware work still required

This update affects the browser preview only. Native C firmware still uses the earlier offline UI. Board Wi-Fi scans/connect, BLE pairing, activation/profile persistence and password/keys need native implementations. Browser screens explicitly say no board radio driver is connected and do not store Wi-Fi passwords or invent scans.

Whether the board should hold wallet private keys or act as an INJ Pass companion is still a product decision. Do not put private keys into the existing application preferences KV. Review hardware entropy, key storage, physical extraction, recovery and firmware update trust before implementing on-board custody. The current browser integration follows the companion model provisionally.

## Test

```bash
node --test firmware/tests/test_activation_vault.mjs
```

Checks encrypt/decrypt, wrong password, ciphertext tampering, non-extractable keys, fresh IV for updates, unsupported record rejection and password length. Browser visual checks cover the welcome/language/network/security screens. Final password setup and live wallet approvals are left to the user. Native firmware/cross-build/flash are unchanged by this update.
