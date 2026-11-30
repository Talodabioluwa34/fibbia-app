# Fibbia

> *Italian: buckle / clasp.*
> **An offline-first, zero-knowledge personal mobile vault for structured bank details, social logins & 2FA recovery codes, and isolated private photos.**

---

## Why Fibbia Exists

General note apps are built for unstructured prose, not sensitive records: account numbers sit mixed with PINs and recovery codes in long scrolling notes, while hidden analytics SDKs or proprietary cloud sync leave users guessing where their data lives.

Fibbia replaces unstructured note walls with calm, zero-telemetry on-device storage:

- **Banks:** Instant 1-tap copy for public account numbers alongside explicitly masked cards, CVVs, card PINs, transfer PINs, BVN, and NIN fields.
- **Logins & 2FA Recovery Codes:** Dedicated credential records per social platform with checkable 2FA backup code lists (`used` tracking) and optional encrypted per-record notes.
- **Isolated Private Media:** Confidential photos encrypted outside SQLite as chunked AEAD blobs behind a separate **Second Lock** (`MDEK` stays unloaded in RAM until unlocked and wipes immediately on tab exit or app backgrounding).
- **Verifiable Ownership (`.fibbia`):** Client-side encrypted snapshot backups to your own Google Drive `appDataFolder` (with local OS Share Sheet export fallback) plus an openly specified snapshot format so your data is never trapped inside a dead app.

---

## Security & Architecture Highlights

- **Runtime:** React Native + TypeScript using **Expo Prebuild (Continuous Native Generation / Custom Dev Client)** — *never Expo Go*.
- **Zero-Telemetry Guarantee:** Zero third-party analytics, attribution SDKs, ad networks, or heap crash uploaders. Network traffic is strictly limited to user-initiated Google Drive `appDataFolder` backup operations.
- **Layered Cryptography:**
  - `Argon2id` KDF derives `Master KEK` from your Master Passphrase.
  - Random 256-bit `Vault DEK` encrypts the `SQLCipher` database and wraps cleanly under Master KEK, a 256-bit Recovery Key, and hardware-backed iOS Keychain / Android Keystore (`BIOMETRY_CURRENT_SET`).
  - Separate `MDEK` subkey (`HKDF(Vault DEK, Second-Lock Salt + Second PIN KDF)`) isolates private media even when the main vault is unlocked.
- **Device & Clipboard Hygiene:**
  - `FLAG_SECURE` on Android + immediate `AppState` privacy veil in App Switcher.
  - `android:allowBackup="false"` + iOS `NSURLIsExcludedFromBackupKey` & `NSFileProtectionComplete`.
  - Android 13+ `isSensitive` clipboard flag and automatic 30-second hash-checked clipboard clearing.

Read the full specifications in [`docs/PRD.md`](./docs/PRD.md), [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), and [`SECURITY.md`](./SECURITY.md).

---

## Visual System

- **Brand Accent:** `#FF8232` across Dark-default (`#0A0A0B` canvas) and full Light parity (`#F7F5F2` canvas, WCAG-verified `#B84700` Light interactive accent).
- **Typography:** `Plus Jakarta Sans` for UI copy and `JetBrains Mono` (`tabular-nums`) for account numbers, masked cards, PINs, and 2FA codes.
- **Icons:** `phosphor-react-native`.

Full token tables and contrast ratios are documented in [`docs/DESIGN-SYSTEM.md`](./docs/DESIGN-SYSTEM.md).

---

## Repository Layout

This repository starts as a clean engineering skeleton ahead of Phase 0 (`npx expo prebuild` native crypto & Drive spike):

```text
fibbia-app/
├── .github/                 # Issue templates, PR checklist template & Dependabot config
├── docs/
│   ├── ARCHITECTURE.md      # Cryptography, SQLCipher schema & .fibbia snapshot spec
│   ├── CI-SETUP.md          # Ready CI & EAS workflow configs (needs GitHub workflow OAuth scope)
│   ├── DESIGN-SYSTEM.md     # Locked Dark/Light palette tokens, WCAG pairs & typography
│   ├── PRD.md               # Product requirements, 4-tab IA & core security flows
│   └── ROADMAP.md           # Phased implementation & store-readiness milestones
├── app/                     # [Phase 0+] Expo Router routes (auth gate + 4 main tabs + Second Lock)
├── src/
│   ├── core/
│   │   ├── crypto/          # [Phase 0+] Argon2id, envelope DEK/MDEK, chunked AEAD media crypto
│   │   ├── storage/         # [Phase 0+] SQLCipher repository & atomic .enc blob store
│   │   └── backup/          # [Phase 0+] BackupProvider adapter, .fibbia packer & Google Drive v3
│   ├── features/            # [Phase 1+] banks, logins, private-media, backup-and-lock
│   └── theme/               # [Phase 0+] Typed Light/Dark design tokens & typography scale
├── .env.example             # Google Drive OAuth client ID placeholders
├── CONTRIBUTING.md          # Engineering rules, commit conventions & verification gates
└── SECURITY.md              # Threat boundaries & private vulnerability reporting
```

---

## Roadmap

See [`docs/ROADMAP.md`](./docs/ROADMAP.md) for the milestone breakdown across Phase 0 (Native Crypto & Drive Spike), Phase 1 (Core Personal Vault MVP), and Phase 2 (Public App Store / Play Store Readiness).

---

## License

Released under the [MIT License](./LICENSE).
