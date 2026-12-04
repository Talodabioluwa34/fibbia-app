# Security Policy — Fibbia

Fibbia handles high-sensitivity credentials, financial details, and private media. Security decisions take precedence over convenience across every change.

---

## Reporting a Vulnerability

**Do NOT open public GitHub issues for suspected security vulnerabilities.**

Please report vulnerabilities privately using [GitHub Security Advisories](https://github.com/Talodabioluwa34/fibbia-app/security/advisories/new) with:

- Clear description of the vulnerability and affected files/modules
- Reproduction steps or proof of concept (never include real credentials, account numbers, or personal `.fibbia` archives)
- Impact assessment (plaintext disk leak, memory retention, key derivation weakness, auth bypass, clipboard leak, etc.)

---

## Supported Architecture & Security Guarantees

### What Fibbia Defends Against

1. **Unencrypted Storage Access / Lost Locked Device:** Structured tables reside inside `SQLCipher` (AES-256), and private media files reside in AEAD-encrypted blobs (`<uuid>.enc`, `<uuid>.thm.enc`). OS cloud/ADB device backups are disabled (`android:allowBackup="false"`, `NSURLIsExcludedFromBackupKey`).
2. **Compromised Cloud Backup Blob:** Google Drive `appDataFolder` acts strictly as dumb ciphertext storage. `.fibbia` snapshots are encrypted client-side using `Argon2id`-derived KEKs + random 256-bit `Vault DEK`; Google never receives plaintext metadata or keys.
3. **Casual Shoulder Surfing & Unlocked-Phone Access to Private Media:** Opening the main vault only loads `Vault DEK`. `MDEK` remains unloaded in RAM until the **Second Lock** PIN is verified and clears immediately upon tab exit or app backgrounding.
4. **Screen Capture & App Switcher Leaks:** `FLAG_SECURE` blocks Android screenshots/recordings and an `AppState` privacy veil obscures previews immediately on `inactive`.
5. **Biometric Tampering:** Hardware-wrapped keys use `BIOMETRY_CURRENT_SET` so adding a new OS fingerprint/Face ID invalidates biometric unlock and forces full Master Passphrase entry.

### What Fibbia Cannot Defend Against (Out-of-Scope Threat Model)

- Malware running with root/jailbreak privileges or OS Accessibility abuse while the vault is actively unlocked
- Hardware keyloggers or compromised system keyboards
- Physical coercion while the device owner is present
- iOS Photos "Recently Deleted" retention (~30 days) after the user approves removing an imported original from the OS camera roll

---

## Non-Negotiable Contributor Security Rules

Any PR violating these invariants will be rejected:

1. **Zero Plaintext Persistence:** Never store credentials, PINs, account metadata, search indexes, or thumbnails in `AsyncStorage`, unencrypted `MMKV`, plain `expo-sqlite`, or unencrypted temp `file://` caches.
2. **Zero Plaintext Logs or Telemetry:** Never send secrets, file paths, record counts, identifiers, or heap dumps to console logs (`__DEV__` guards required even for debug traces) or third-party telemetry SDKs.
3. **Atomic Backup & Delete Ordering:** Never trigger `deleteAssetsAsync` before temp write + `fsync` + atomic rename + SQLCipher index commit succeed. Never prune prior Google Drive snapshots before upload integrity verification succeeds.
4. **Zero Committed Secrets:** Never commit `.env*` (except `.env.example`), keystores, signing certificates, `.sqlite`/`.db` files, or test `.fibbia` bundles.
