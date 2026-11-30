# Engineering Roadmap & Milestones — Fibbia

Tracks delivery from clean engineering skeleton through physical-device crypto verification, personal MVP dogfooding, and public store readiness.

---

## Milestone 0: Repository & Engineering Foundation
- [x] Initialize `Talodabioluwa34/fibbia-app` repository on `main` (`LICENSE`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.nvmrc`, `.env.example`)
- [x] Document PRD, System Architecture, Design System tokens (WCAG 2.2 AA Light + Dark `#FF8232`), Security Policy, Contributing standards, PR/Issue templates, and Dependabot (`docs/architecture-and-governance` PR)
- [ ] Grant GitHub CLI `workflow` OAuth scope and install `.github/workflows/ci.yml` & `eas-preview.yml` (see [`docs/CI-SETUP.md`](./CI-SETUP.md))

---

## Phase 0: Native Crypto & Drive Technical Spike (`feature/phase0-crypto-spike`)
*Goal: Prove every native security and backup primitive runs cleanly in Expo Prebuild Custom Dev Client on both Android and iOS before building full screens.*
- [ ] Initialize Expo SDK + Strict TypeScript + Expo Router (`eas.json` with `development`, `preview`, `production` profiles)
- [ ] Configure `app.config.ts` with `android:allowBackup="false"`, `dataExtractionRules`, `NSURLIsExcludedFromBackupKey`, `NSFileProtectionComplete`, and Google OAuth scheme
- [ ] Implement and unit-test typed `src/theme/tokens.ts` matching [`docs/DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md)
- [ ] Verify `SQLCipher` + `Argon2id` + `Vault DEK` / `MDEK` envelope wrapping + hardware `BIOMETRY_CURRENT_SET` key wrapping on physical Android and iOS devices
- [ ] Verify streaming AEAD photo + thumbnail encryption/decryption into app sandbox + `AppState` privacy veil + `preventScreenCaptureAsync` (`FLAG_SECURE`)
- [ ] Verify `BackupProvider` round-trip (`uploadSnapshot`, `listSnapshots`, `downloadSnapshot`, `deleteSnapshot`) against Google Drive `appDataFolder`

---

## Phase 1: Core Personal Vault MVP
*Goal: Daily driver vault migrating secrets out of unstructured note apps with verified backup/restore reliability.*
- [ ] **Onboarding & Locks:** Create Vault, Master Passphrase, mandatory Recovery Key spot-check verification, 6-digit Vault PIN + biometric prompt, and cold-restore flow (`Google Drive` / `.fibbia` file)
- [ ] **Banks (`feature/banks-vault`):** Structured accounts, cards, CVV/PIN, BVN/NIN records, optional encrypted notes, 1-tap copy + 30s hash-verified clipboard auto-clear (`isSensitive` on Android 13+)
- [ ] **Logins (`feature/logins-vault`):** Social logins, CSPRNG password generator, checkable 2FA recovery backup codes (`used` state), search isolated from Private media
- [ ] **Private Space (`feature/private-media`):** Separate 6-digit Second Lock gate (`0ms` `MDEK` wipe on leave/background), atomic gallery import, post-encrypt delete-original prompt, RAM-only viewer, Discreet Mode toggle
- [ ] **Backup & Portability (`feature/fibbia-backup`):** `.fibbia` packer/unpacker (`FIB1`), 3-snapshot Drive rotation, local OS Share-Sheet fallback, Master-Passphrase-gated readable export
- [ ] Dogfood personally and pass clean fresh-device wipe & restore validation

---

## Phase 2: Public App Store & Play Store Readiness
- [ ] Complete Google OAuth `drive.appdata` app verification (privacy policy, verified domain, scope demo video)
- [ ] Accessibility audit (`48x48dp` targets, VoiceOver / TalkBack semantics, Dynamic Type, WCAG contrast checks)
- [ ] Plaintext-leak & penetration audit across disk, backups, temp caches, clipboard, and logs
- [ ] Evaluate v1.5 native OS Autofill credential provider extensions
