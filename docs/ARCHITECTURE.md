# System Architecture — Fibbia

**Architecture Model:** Local-First, Zero-Knowledge Mobile Vault + Dumb Cloud Blob Backup.

---

## 1. Architecture Overview

- **Execution:** Cross-platform **React Native (TypeScript)** built with **Expo Prebuild (Continuous Native Generation / Custom Dev Client)** — *never Expo Go*, because native SQLCipher, Argon2id/AEAD file encryption, Keychain/Keystore hardware wrapping, screen-capture protection, and Google Sign-In require custom native modules.
- **No custom backend in v1:** All cryptographic operations, indexing, search, and media encryption execute **100% on-device**.
- **Google Drive (`appDataFolder`) as dumb ciphertext storage:** Connects directly to Google Drive's app-scoped hidden folder over HTTPS using OAuth 2.0 + PKCE (`drive.appdata` scope). Google never receives plaintext secrets, filenames, thumbnails, or decryption keys.
- **Backup abstraction (`BackupProvider`):** Backup operations sit behind a strict interface (`uploadSnapshot`, `listSnapshots`, `downloadSnapshot`, `deleteSnapshot`) so future providers (e.g., iCloud or self-hosted S3 E2EE) can be added without modifying vault crypto or database schemas.

```text
+-------------------------------------------------------------------+
| React Native UI (Expo Prebuild - iOS & Android)                   |
| - Screen Privacy Veil (inactive/background) + FLAG_SECURE         |
| - Main Vault Tabs (Banks - Logins - Private - Backup & Lock)      |
+----------------------------------+--------------------------------+
                                   |
                   In-Memory Session Keys Only
                  (zeroed on lock / background)
                                   |
+----------------------------------v--------------------------------+
| Native Crypto & Vault Engine (TypeScript + JSI/Native Modules)    |
| - Argon2id KDF (Master Passphrase -> KEK)                         |
| - Envelope Encryption: Random 256-bit DEK + Media Subkey (MDEK)   |
| - Keychain / Keystore Biometric Key Wrapping                      |
| - Clipboard Auto-Clear Timer + Secure Temp Wipe                   |
+----------------+---------------------------------+----------------+
                 |                                 |
+----------------v----------------+ +--------------v----------------+
| Encrypted Structured DB         | | Encrypted Media Blob Store    |
| (SQLCipher / AES-256)           | | (App Private Sandbox /files)  |
| - Bank Details (acc, card, PIN) | | - <uuid>.enc (AEAD encrypted) |
| - Social Logins + 2FA codes     | | - <uuid>.thm.enc (encrypted)  |
| - Media Index (encrypted meta)  | | - Excluded from OS backups    |
+----------------+----------------+ +--------------+----------------+
                 |                                 |
                 +----------------+----------------+
                                  |
             Encrypted Snapshot Bundle (.fibbia)
             (Single AEAD archive + version manifest)
                                  |
+---------------------------------v---------------------------------+
| BackupProvider Adapter                                            |
| - Primary: Google Drive API v3 (appDataFolder)                    |
| - Fallback: OS Share Sheet (.fibbia local export / import)        |
+-------------------------------------------------------------------+
```

---

## 2. Technology Choices

| Layer | Planned Choice | Rationale & Constraints |
|---|---|---|
| **App Framework** | **Expo SDK (Prebuild / Dev Client)** + Strict TypeScript | Fast iteration + config plugins for native security modules. Never Expo Go. |
| **Navigation** | **Expo Router** | Clean route isolation so `Private` stack mounts zero media screens until Second Lock resolves. |
| **Key Derivation (KDF)** | **Argon2id** (`react-native-argon2` or `libsodium` `crypto_pwhash`) | Memory-hard resistance against GPU brute-force attacks if a `.fibbia` snapshot is stolen. |
| **Symmetric & File Crypto** | **XChaCha20-Poly1305** or **AES-256-GCM** (`react-native-quick-crypto` / `libsodium`) | AEAD tamper detection + streaming/chunked file encryption without OOM on high-resolution photos. |
| **Structured DB** | **SQLCipher** (`op-sqlite` or `expo-sqlite` SQLCipher) | Encrypts tables, columns, and search indexes at rest. Never use `AsyncStorage`, plain `MMKV`, or plain SQLite for secrets/metadata. |
| **Hardware Key Storage** | **iOS Keychain / Secure Enclave** + **Android Keystore** (`react-native-keychain` / `expo-secure-store`) | Wraps local quick-unlock material with `BIOMETRY_CURRENT_SET` so biometric enrollment changes force Master Passphrase re-entry. |
| **Media Handling** | `expo-image-picker` + `expo-media-library` | Encrypts into app sandbox + `fsync` + SQLCipher commit before any optional original gallery deletion prompt. Never expose plaintext `file://` caches. |
| **Screen Privacy** | `expo-screen-capture` (`preventScreenCaptureAsync`) + `AppState` privacy veil | Enforces `FLAG_SECURE` on Android and hides App Switcher previews on `inactive`. |
| **Clipboard Hygiene** | `expo-clipboard` + 30s hash-matched timer + Android 13+ `isSensitive` | Suppresses OS clipboard preview popup where supported and clears stale copied secrets after 30s or manual Lock. |
| **Cloud Backup** | `@react-native-google-signin/google-signin` + Drive REST v3 (`drive.appdata`) | Direct device-to-Drive encrypted uploads with zero intermediary server. |

---

## 3. Cryptographic & Key Hierarchy

Separating user unlock credentials from the **Data Encryption Key (`DEK`)** enables passphrase rotation, biometric toggling, and Second Lock resets without re-encrypting every media blob on disk.

```text
Master Passphrase
  |  + Random 128-bit Salt
  v  [Argon2id]
Master KEK ---------------------> Wrapped Copy A of Vault DEK (DB header & .fibbia manifest)

256-bit Random Recovery Key (24 words / formatted key)
  |  [Argon2id / HKDF]
  v
Recovery KEK -------------------> Wrapped Copy B of Vault DEK (emergency cold restore)

Vault DEK (Random 256-bit key -- encrypts SQLCipher DB + derives Item Keys)
  +--> Wrapped Copy C: Protected in iOS Keychain / Android Keystore (BIOMETRY_CURRENT_SET)
  +--> Media Subkey (MDEK): HKDF(Vault DEK, Second-Lock Salt + Second PIN KDF)
         - Unloaded in RAM until Second Lock resolves
         - Wiped in 0ms on Private tab exit or app backgrounding
```

### OS Backup Exclusions

- **Android:** `android:allowBackup="false"` plus `dataExtractionRules` excluding the SQLCipher database and encrypted media store from ADB/Auto Backup.
- **iOS:** `NSURLIsExcludedFromBackupKey = true` and `NSFileProtectionComplete` on vault storage directories.

---

## 4. Data Model (SQLCipher + Chunked Blob Store)

1. **`vault_meta`**
   - `vault_id`, `schema_version`, `created_at`, `updated_at`
   - `kdf_params` (Argon2id salt, ops/memory limits), `wrapped_dek_master`, `wrapped_dek_recovery`
   - `second_lock_salt`, `second_lock_verifier`, `wrapped_mdek_by_second_lock`
   - `auto_lock_seconds` (`0 | 15 | 30 | 60 | 300`), `clipboard_clear_seconds` (default `30`), `screenshot_block_enabled` (default `true`)
   - `last_backup_at`, `last_backup_revision`, `changes_since_backup`
2. **`bank_details`**
   - `id`, `bank_name`, `account_label`, `record_type` (`bank_account | debit_credit_card | national_id_bank`)
   - `account_number`, `account_name`, `routing_or_swift`
   - `card_pan_enc`, `card_expiry`, `card_cvv_enc`, `card_pin_enc`, `transfer_pin_enc`
   - `bvn_enc`, `nin_enc`, `notes_enc`
   - `is_favorite`, `created_at`, `updated_at`, `deleted_at`
3. **`social_logins`**
   - `id`, `platform_name`, `platform_slug`
   - `username_or_handle`, `email`, `phone`, `password_enc`, `two_fa_type` (`none | totp_app | sms | email`), `backup_codes_enc` (structured list with `used` state), `notes`
   - `is_favorite`, `created_at`, `updated_at`, `deleted_at`
4. **`private_media_index`** *(queried & decrypted only while `MDEK` is active in RAM)*
   - `id`, `blob_filename` (`<uuid>.enc`), `thumb_filename` (`<uuid>.thm.enc`)
   - `mime_type`, `byte_size`, `width`, `height`, `caption_enc`
   - `original_gallery_deleted`, `captured_at`, `created_at`, `deleted_at`
5. **`backup_snapshots`**
   - `id`, `provider` (`google_drive_appdata | local_export`), `remote_file_id`, `snapshot_hash`, `byte_size`, `status` (`pending | uploaded | failed`), `created_at`, `error_code`

---

## 5. `.fibbia` Snapshot Format & Backup Invariants

- Single archive containing:
  1. Magic header + version (`FIB1`) + Argon2id KDF parameters + `wrapped_dek_master` + `wrapped_dek_recovery` + header AEAD authentication tag
  2. Point-in-time SQLCipher snapshot (`VACUUM INTO`)
  3. Encrypted media blobs (`<uuid>.enc` + `<uuid>.thm.enc`)
- **3-Snapshot Rotation:** Google Drive `appDataFolder` retains `vault-latest.fibbia`, `vault-prev-1.fibbia`, and `vault-prev-2.fibbia`. Previous snapshots are never pruned until the new upload and checksum/size verification complete.
- **Anti-Lock-In & Portability:** Keeping `.fibbia` openly specified ensures vault owners can always inspect or extract their data outside the mobile client, complemented by a Master-Passphrase-gated **Export readable copy** option in `Backup & Lock`.

---

## 6. Key Failure Mitigations

- **Interrupted gallery import/delete:** Atomic read -> encrypt blob + thumbnail -> write temp -> `fsync` -> rename -> SQLCipher commit -> only then request OS `deleteAssetsAsync` (noting iOS "Recently Deleted" retains deleted photos for 30 days unless emptied).
- **Interrupted backup upload:** Upload under a fresh timestamped/temp remote name, verify integrity before promoting and rotating oldest snapshot.
- **Forgotten Master Passphrase:** Mandatory Recovery Key confirmation step during initial onboarding before accessing vault tabs.
- **Forgotten Second Lock PIN:** Reset requires re-authenticating with the full Master Passphrase (cannot be bypassed by device biometrics alone).
