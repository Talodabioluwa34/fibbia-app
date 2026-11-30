# Contributing to Fibbia

Thank you for contributing to **Fibbia**. This document defines our Git workflow, Expo Prebuild standards, and mandatory mobile security gates.

---

## 1. Workflow & Branching

We use clean **GitHub Flow** anchored on `main`:

- `main` — Always shippable. Protected against unreviewed force pushes; releases tagged as `vX.Y.Z`.
- Feature & fix branches cut from `main`:
  - `feature/<short-name>` — New vault capabilities (e.g., `feature/phase0-crypto-spike`)
  - `fix/<issue-id>-<short-name>` — Bug fixes
  - `security/<short-name>` — Hardening, crypto fixes, or privacy controls
  - `chore/<short-name>` — Tooling, CI, dependency bumps
  - `docs/<short-name>` — Documentation updates

### Commit Messages

All commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <imperative summary>

[optional body explaining why]
```

Allowed types: `feat`, `fix`, `security`, `perf`, `refactor`, `test`, `chore`, `docs`.

---

## 2. Mobile Engineering & Security Standards

1. **Expo Prebuild Only (Never Expo Go):**
   Native SQLCipher, Argon2id, AEAD media streaming, Keychain/Keystore hardware ACLs, and `FLAG_SECURE` require custom dev builds (`npx expo prebuild --clean` -> `npx expo run:android` / `run:ios`). Never commit generated `android/` or `ios/` directories unless explicitly adopting bare native customization outside config plugins.
2. **Offline-First & Atomic Persistence:**
   Every vault create/edit/delete operates strictly against on-device SQLCipher + atomic temp-write/fsync/rename file operations. Network operations exist solely inside explicit backup actions via `BackupProvider`.
3. **Cryptographic Isolation:**
   - Never keep `MDEK` alive outside an unlocked Private Space session (`0ms` wipe on tab blur/background).
   - Never expose decrypted secrets or plaintext media URIs to disk image caches.
4. **Clipboard & Screen Protection:**
   Sensitive copies (`password`, `card_pan`, `cvv`, `pin`, `bvn`, `nin`, `backup_codes`) must set Android 13+ `isSensitive` and arm the 30-second hash-verified clipboard clear timer (clearing immediately on manual Lock).
5. **Accessibility & Visual Tokens:**
   - Touch targets must be at least `48x48dp`.
   - Enforce semantic tokens from [`docs/DESIGN-SYSTEM.md`](./docs/DESIGN-SYSTEM.md) (`#B84700` for Light mode interactive text/borders/icons; `#0A0A0B` text on `#FF8232` CTAs).
6. **Zero Telemetry:**
   Do not add analytics, crash-dump SDKs, remote feature flags, or hidden outbound requests.

---

## 3. Local Verification Gates & CI

Once Phase 0 initializes the Expo package workspace (`Node 20 LTS` via `.nvmrc`), every PR must pass:

```bash
npm run lint
npm run typecheck
npm test
```

Physical-device verification on both **Android** and **iOS** is required for changes touching native crypto, SQLCipher migrations, biometrics, `FLAG_SECURE`/privacy veil, gallery delete prompts, or Google Drive backup. See [`docs/CI-SETUP.md`](./docs/CI-SETUP.md) for enabling GitHub Actions CI & EAS Build dispatch workflows.
