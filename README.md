# Fibbia

> *Italian: buckle / clasp.*
> **An offline-first, zero-knowledge personal mobile vault for structured bank details, social logins & 2FA recovery codes, and isolated private photos.**

---

## Overview

Fibbia replaces unstructured text-note storage with calm, structured, on-device encrypted records across three v1 categories:

- **Banks:** Instant 1-tap account-number copy paired with explicitly masked card PAN, expiry, CVV, card PIN, transfer PIN, BVN, and NIN fields.
- **Logins & 2FA Recovery Codes:** Dedicated records per social platform with checkable 2FA backup code lists (`used` status) and optional encrypted per-record notes.
- **Isolated Private Media:** Confidential personal photos encrypted outside SQLite as chunked AEAD blobs behind a separate **Second Lock** (`MDEK` remains unloaded until authenticated and wipes immediately on tab exit or app backgrounding).
- **Encrypted Ownership (`.fibbia`):** Client-side encrypted snapshots backed up to your Google Drive `appDataFolder` (plus offline OS Share Sheet export fallback) with an openly specified format.

---

## Stack & Security Posture

- **Framework:** React Native + TypeScript using **Expo Prebuild (Custom Dev Client)** — never Expo Go.
- **Cryptography & Storage:** `Argon2id` KDF, 256-bit `Vault DEK` + isolated `MDEK` envelope hierarchy, `SQLCipher`, streaming AEAD blobs, and hardware-wrapped iOS Keychain / Android Keystore (`BIOMETRY_CURRENT_SET`).
- **Telemetry:** Zero third-party analytics, attribution SDKs, ad networks, or crash memory dumps.
- **Brand & Theme:** `#FF8232` accent across Dark-default (`#0A0A0B`) and WCAG 2.2 AA Light parity (`#F7F5F2`, `#B84700` Light interactive accent) with `Plus Jakarta Sans` and `JetBrains Mono` (`tabular-nums`).

---

## Repository Status

Baseline repository seeded on `main`. See the open foundation pull request (`docs/architecture-and-governance`) for full Product Requirements (`docs/PRD.md`), Technical Architecture (`docs/ARCHITECTURE.md`), Design System (`docs/DESIGN-SYSTEM.md`), Roadmap (`docs/ROADMAP.md`), `SECURITY.md`, `CONTRIBUTING.md`, and mobile PR/issue templates.

## License

Released under the [MIT License](./LICENSE).
