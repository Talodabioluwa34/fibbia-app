# UX Copy & Microcopy Specification — Fibbia (v1)

Canonical English UI copy across all v1 screens, inline errors, sheets, and confirmation states (**calm, exact register**; zero lorem ipsum, zero generic `"Something went wrong"` errors).

---

## 1. Onboarding & Recovery (`Flow 1`)

### Welcome / Start
- **Title:** `Keep your secrets in one private place`
- **Subtitle:** `Encrypted on this device. No tracking, no cloud account required to start.`
- **Primary CTA:** `Create new vault`
- **Secondary Action:** `Restore from Google Drive or backup file`

### Set Master Passphrase
- **Title:** `Create your Master Passphrase`
- **Helper:** `This locks your entire vault and encrypts your Google Drive backups. We never see it and cannot reset it for you.`
- **Fields:**
  - `Master Passphrase` — placeholder: `At least 10 characters, mix words you remember`
  - `Confirm passphrase` — placeholder: `Re-enter your Master Passphrase`
- **Inline Errors:**
  - Too short: `Use at least 10 characters—four unrelated words work well and are easy to type.`
  - Mismatch: `These passphrases don't match. Check both fields.`
- **Primary CTA:** `Save Master Passphrase`

### Save & Verify Recovery Key (Mandatory Gate)
- **Title:** `Save your Recovery Key`
- **Body:** `If you forget your Master Passphrase or lose this phone, this 24-word key is the only way to unlock your Google Drive backup. Write it down or save it outside this phone.`
- **Copy Action:** `Copy recovery key` → Toast: `Recovery key copied · Clipboard clears in 30s`
- **Primary CTA:** `I saved it — verify now`
- **Spot-Check Sheet:** `Confirm two words from your key` (e.g., `Word #4`, `Word #19`)
  - Error: `Word #4 doesn't match your Recovery Key. Check your note or paper copy.`
  - CTA: `Confirm & continue`

### Set Quick PINs
- **Title:** `Set your quick PINs`
- **Main Vault PIN (6 digits):** `Used when opening the app daily for logins and bank details.`
  - Toggle: `Use Face ID / Fingerprint for main vault`
- **Private Space PIN (6 digits, distinct):** `Required every time you open Confidential Pictures. Locks immediately when you leave that tab.`
  - Same-PIN warning: `This matches your main Vault PIN. Pick a different PIN so someone watching you unlock the app can't open Private Space.`
- **Primary CTA:** `Finish setup`

### Optional Google Drive Connect
- **Title:** `Back up safely to Google Drive?`
- **Body:** `Fibbia encrypts everything on this phone first, then saves a locked snapshot to a hidden folder in your Google Drive.`
- **Primary CTA:** `Connect Google Drive` · **Secondary:** `Skip for now`

---

## 2. Main Vault Lock Screen (`Flow 2`)

- **Title:** `Locked`
- **Keypad Caption:** `Fibbia Secure Numeric Keypad`
- **Escapes:** `Use biometrics` · `Use Master Passphrase`
- **Errors:**
  - Attempts 1–4: `Incorrect PIN. {remaining} attempts left.`
  - Cooldown active: `Too many tries. Wait {seconds}s, or unlock with your Master Passphrase.`
  - Biometrics invalidated (`BIOMETRY_CURRENT_SET`): `Biometrics reset on this device. Enter your Master Passphrase to re-enable quick unlock.`

---

## 3. Banks Tab

### List & Search
- **Header:** `Banks` · **Add action:** `+` (`aria-label="Add bank details"`)
- **Search placeholder:** `Search bank, account label, or last 4 digits`
- **Row Copy CTA:** `Copy` (`aria-label="Copy account number for {bankLabel}"`)
- **Empty (First run):** Title `No bank details saved yet` · Body `Keep account numbers ready for one-tap copy, while cards, PINs, and BVN stay masked until you tap.` · CTAs `Add bank account` / `Add card`
- **Empty (Search miss):** Title `No bank records match "{query}"` · Body `Check the bank name or clear search to show all saved accounts.` · CTA `Clear search`

### Detail & Add/Edit Sheet
- **Detail Section A (`Shareable details`):** `Bank` · `Account name` · `Account number`
- **Detail Section B (`Private credentials`, masked by default):** `Card number` · `Expiry` · `CVV` · `Card PIN` · `Transfer PIN` · `BVN` · `NIN` · `Notes` (`Show` / `Hide`)
- **Actions:** `Pin to top` / `Unpin` · `Edit` · `Delete record`
- **Add/Edit Placeholders:** `Bank name` (`e.g. Example Bank`), `Label (optional)` (`e.g. Salary account, Daily spend`), `Account number` (`e.g. 0123456789`), `Account name` (`Name printed on the account`), `Card number (optional)` (`16-19 digit card number`), `Expiry (MM/YY)` (`08/29`), `CVV`, `Card PIN`, `Transfer PIN`, `BVN`, `NIN`, `Notes (optional)` (`e.g. Branch or transfer limit reminder`)
- **Validation error:** `Enter a bank name and either an account number or card number to save.`
- **Delete modal:** Title `Delete {accountLabel}?` · Body `This removes {bankName} details from this device. If you haven't backed up since adding it, it cannot be recovered.` · Destructive `Delete bank record` · Cancel `Keep record`

---

## 4. Logins Tab & Shared Copy Toast

### List & Add/Edit Sheet
- **Header:** `Logins` · **Add action:** `+` (`aria-label="Add social login"`)
- **Search placeholder:** `Search platform, @handle, or email`
- **Empty (First run):** Title `No social logins saved yet` · Body `Save handles, passwords, and 2FA backup codes cleanly—no digging through plain text notes.` · CTA `Add social login`
- **Empty (Search miss):** Title `No logins match "{query}"` · Body `Try another platform name or clear your search.` · CTA `Clear search`
- **Fields:** `Platform` (`e.g. Instagram, X, TikTok`), `Username or handle` (`@handle`), `Email` (`you@example.com`), `Phone (optional)`, `Password` (`Enter or generate a strong password` + inline `Generate`), `2FA backup codes (optional)` (`One code per line`), `Notes (optional)` (`e.g. Recovery email used`)
- **Password Generator:** `Length: 16` · `Letters & numbers` · `Symbols (!@#$)` · `Regenerate` · `Use password`
- **Primary CTA:** `Save login`

### Shared Clipboard Toast
- `{Field} copied · Clears in 30s` (e.g. `Account number copied · Clears in 30s`, `Password copied · Clears in 30s`)
- Inline button: `Clear now` → `Clipboard cleared.`

---

## 5. Private Space (`Flow 3`)

- **Second Lock Title:** `Private Space` · **Subtitle:** `Enter your Private PIN. Locks automatically the moment you switch away.` · **Escape:** `Forgot Private PIN? Reset with Master Passphrase`
- **Unlocked Header:** `Private Space` · Actions `Lock` + `+ Import`
- **Empty:** Title `No confidential pictures yet` · Body `Pictures imported here are encrypted on-device, hidden from Home, and never included in phone gallery backups.` · CTA `Import from Photos`
- **Import progress:** `Encrypting {done} of {total} pictures...`
- **Permission denied:** Title `Photo library access is off` · Body `Allow photo access in Settings so you can pick pictures to encrypt. Only the photos you select are read.` · CTA `Open Settings`
- **Partial encrypt failure:** Title `{failed} of {total} pictures couldn't be encrypted` · Body `Check free storage space and retry. Your original photos were kept untouched.` · CTA `Retry failed`
- **Delete Originals Sheet:** Title `Delete originals from Photos?` · Body `{count} encrypted pictures are safely stored in Private Space. Remove the unencrypted copies from your phone gallery?`
  - iOS note: `iPhone moves deleted pictures to Photos -> Recently Deleted for 30 days unless you empty that album.`
  - Android note: `Your phone may move deleted photos to Trash for 30 days depending on your gallery app.`
  - Primary `Delete {count} originals` · Secondary `Keep in Photos`
- **Viewer Delete Modal:** `Permanently delete this picture? It cannot be restored unless saved in an earlier backup.` (`Delete permanently` / `Cancel`)

---

## 6. Backup & Lock Tab + Cold Restore (`Flow 4`)

- **Drive Not Connected:** Title `Google Drive backup is off` · Body `Connect your Gmail / Google account to store an encrypted snapshot in Drive's hidden app folder. Google cannot read your secrets.` · CTA `Connect Google Drive`
- **Drive Up to Date:** Title `Backed up to Google Drive` · Meta `{email} · Last backup: {relativeTime} ({sizeMB} MB encrypted)` · CTA `Back up now`
- **Pending Changes (Drift):** Badge `{count} changes not backed up` · Body `Back up now so losing or replacing this phone won't lose your latest edits.` · CTA `Back up now`
- **Expired OAuth Session:** Title `Reconnect Google Drive` · Body `Your Google backup session expired. Sign in again to keep backing up—all local data is safe.` · CTAs `Reconnect Google Drive` / `Export .fibbia file`
- **Offline:** Title `Can't reach Google Drive—you're offline` · Body `Your vault stays safely encrypted on this phone. Retry when online or save a local backup file.` · CTAs `Retry backup` / `Save local backup file`
- **Security & Portability Controls:**
  - `Appearance` (`Dark` / `System` / `Light`)
  - `Auto-lock main vault` (`Immediate` · `15s` · `30s` · `1m` · `5m`, default `30 seconds`)
  - `Clear clipboard after` (`30 seconds`)
  - `Hide Private tab from bar` (`Moves Private Space inside Backup & Lock when on.`)
  - `Block screenshots & app previews` (locked on by default)
  - `Verify Recovery Key` (`Confirm you still have your 24-word key`)
  - `Export readable copy` (warning: `This creates an unencrypted file of your logins, bank details, and photos. Save it somewhere safe and delete it immediately after.` — `Master Passphrase` required)
  - `Disconnect Google Drive` (`Disconnect only` / `Disconnect & delete Drive backups`)
- **Cold Restore:** Title `Restore your vault` · Body `Sign in with the Google account that holds your backup, or choose a .fibbia file from this phone.` · CTAs `Restore from Google Drive` / `Choose .fibbia file` · Error `That passphrase didn't unlock this backup. Check for typos, or switch to your 24-word Recovery Key.` · Success `Vault restored ({loginsCount} logins, {banksCount} bank records, {photosCount} private pictures). Set a new quick PIN for this device.`
