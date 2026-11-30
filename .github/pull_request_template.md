## Summary
<!-- Concise summary of what this PR changes and why -->

## Related Issue
- Closes #[issue-number]

## Type of Change
- [ ] Feature (`feat`)
- [ ] Bug fix (`fix`)
- [ ] Security hardening / crypto (`security`)
- [ ] Performance (`perf`)
- [ ] Refactor / chore / docs

## Verification Checklist
### Platform & Environment
- [ ] Tested on **Expo Prebuild Custom Dev Client** (not Expo Go)
- [ ] Verified in Airplane Mode / offline (zero blocking network calls for core vault actions)
- [ ] Android physical device or emulator checked
- [ ] iOS physical device or simulator checked (if applicable)

### Security & Privacy Invariants
- [ ] Zero plaintext secrets in `AsyncStorage`, plain SQLite, logs, or temporary unencrypted `file://` caches
- [ ] `MDEK` / Private Media session clears immediately on tab leave and app backgrounding
- [ ] `FLAG_SECURE` and `AppState` privacy veil verified on touched screens
- [ ] Clipboard auto-clear (30s / lock clear) and Android 13+ `isSensitive` preserved for secret copies
- [ ] Unit tests covering changed crypto, storage, backup, or lock logic pass (`npm test`)

## Notes for Reviewers
<!-- Key tradeoffs, native config plugin impacts, or migration notes -->
