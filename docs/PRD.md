# Product Requirements Document (PRD) — Fibbia

> Cross-platform personal mobile vault (**iOS & Android**, **React Native / Expo Prebuild**) for structured bank details, social logins & 2FA recovery codes, and isolated private photos.

---

## 1. Problem & Product Wedge

Storing sensitive credentials inside general note apps forces account numbers, card PINs, social passwords, and 2FA codes into unstructured text walls while relying on opaque third-party apps with unknown telemetry or abandonment risk.

**Fibbia** replaces flat notes with:
- Structured, per-field secret schemas (1-tap public account copy + explicitly masked sensitive fields)
- Isolated confidential media storage behind a distinct cryptographic Second Lock
- Offline-first encrypted on-device storage paired with client-side `.fibbia` backups to the user's own Google Drive (`appDataFolder`)
- Zero third-party analytics/tracking SDKs and an openly documented `.fibbia` format to prevent vendor lock-in

---

## 2. Strict v1 Scope & Out-of-Scope Boundaries

### In Scope (v1)
1. **Bank Details (`Banks` tab):** Structured accounts (`account_number` quick copy, `account_name`, `routing_or_swift`), cards (`card_pan_enc`, `card_expiry`, `card_cvv_enc`, `card_pin_enc`, `transfer_pin_enc`), optional national banking IDs (`bvn_enc`, `nin_enc`), and optional per-record encrypted note (`notes_enc`).
2. **Social Logins + 2FA Recovery Codes (`Logins` tab):** Structured `platform_name`, handle/email/phone, masked password, `two_fa_type` (`none | totp_app | sms | email`), structured 2FA backup code list with `used` checkboxes, inline CSPRNG strong-password generator, and optional note.
3. **Confidential Personal Pictures (`Private` tab):** Isolated encrypted blob storage (`<uuid>.enc` + `<uuid>.thm.enc`) locked behind a distinct Second Lock PIN (`MDEK` stays unloaded until opened and clears on tab switch or app backgrounding), RAM-only thumbnails, atomic import + verified write before prompting to delete originals from Photos (with honest OS "Recently Deleted" microcopy).
4. **Offline-First Backup & Lock (`Backup & Lock` tab):** Client-side encrypted `.fibbia` snapshot backup to Google Drive `appDataFolder` (3-snapshot rotation) + offline Share Sheet `.fibbia` fallback + cold-start Recovery Key / Master Passphrase restore + Master-Passphrase-gated readable export option.

### Explicitly Out of Scope for v1
- Standalone unstructured Secure Notes module (records keep optional per-item encrypted notes instead)
- Identity document scans or crypto seed phrase templates
- Native OS Autofill credential provider extensions (v1 uses 1-tap masked copy + 30s hash-checked clipboard auto-clear)
- Alternate/discreet launcher icon & app-name swapping (evaluated for Phase 2; v1 ships optional Discreet Tab Mode hiding `Private` inside `Backup & Lock`)
- Shared family/team vaults or custom backend sync servers
- Any third-party analytics, attribution, ad, or heap-dump crash SDKs

---

## 3. Information Architecture (4 Primary Tabs)

| Tab | Primary Job | Access & Visibility |
|---|---|---|
| **1. Banks** *(default landing tab; configurable to Logins)* | Grab account numbers in < 5s or inspect masked card/PIN/BVN | Unlocked with Main Vault (`Vault DEK`); never returns Private media |
| **2. Logins** | Retrieve social credentials or check off 2FA recovery codes | Unlocked with Main Vault (`Vault DEK`); inline search across logins/banks only |
| **3. Private** | Import & view confidential photos safely | **Isolated Zone:** Behind 6-digit Second Lock PIN; shows zero thumbnails or counts while locked |
| **4. Backup & Lock** | Inspect backup health, configure locks & trigger recovery/export | Drive status, pending change count, Back up now, Auto-lock timer (`0/15/30/60/300s`), Clipboard timer, Discreet Mode toggle, Recovery Key re-verify |

*Discreet Mode:* When enabled under `Backup & Lock`, hides the `Private` tab from the bottom bar and moves Private Space entry inside `Backup & Lock`.

---

## 4. Core Functional & UX Requirements

1. **First-Run Onboarding & Recovery Verification:** No account signup gate blocks local vault creation. Users set a Master Passphrase, generate a 256-bit Recovery Key (24 words / formatted key), **must pass a mandatory Recovery Key verification spot-check** before vault creation finishes, set Quick Vault PIN + biometrics and a distinct 6-digit Private Space PIN, then optionally connect Google Drive.
2. **Daily Unlock & Public Retrieval:** Returning cold start triggers OS biometrics over a 6-digit numeric pad (*"Fibbia Secure Numeric Keypad"*). Vault unlocks automatically on the 6th digit; 5 incorrect PIN attempts trigger a 30s cooldown plus Master Passphrase escape.
3. **Clipboard & Screen Privacy:** High-risk copies attach Android 13+ `isSensitive`, trigger a 30s hash-checked clipboard auto-clear timer (with instant 1-tap *"Clear now"* feedback), clear immediately on manual Lock, enforce Android `FLAG_SECURE`, and engage an immediate `AppState` privacy veil on `inactive`/`background`.
4. **Atomic Media Import Integrity:** Never trigger `deleteAssetsAsync` unless encrypted blob + encrypted thumbnail write, `fsync`, rename, and SQLCipher index commit all succeed cleanly.
5. **Failure Recovery:** Interrupted Drive uploads write to a temp/new remote object and preserve the prior 2 valid snapshots until checksum/size validation passes. Expired Testing-mode Google OAuth tokens surface an explicit inline reconnect CTA alongside local `.fibbia` Share-Sheet export.

---

## 5. Success Benchmarks

- Retrieve and copy a bank account number or social login in under 5 seconds in public with zero confidential photo leakage.
- Complete a cold restore onto a clean device from Google Drive `appDataFolder` or local `.fibbia` file with 100% SQLCipher & media integrity.
