# Motion System — Fibbia

**Principle:** *Quiet precision — motion communicates security boundaries and tactile confirmation, never decoration.*

---

## 1. Strategy & Security Non-Negotiables

A daily vault opened 5–15 times a day fails if unlocking, switching tabs, or copying feels floaty, and leaks secrets if privacy boundaries animate slowly.

- **Animate with intent:** `< 80ms` tactile feedback on keypad taps and copy swaps, spatial push continuity into detail/viewer screens, and clear damped rejection on wrong PINs.
- **Refuse to animate:**
  - **App-Switcher Privacy Veil (`AppState -> inactive/background`):** Mounts in **`0ms`** (instant opaque `#0A0A0B` cut) so OS snapshots never capture a mid-fade frame of secrets or photos.
  - **`Private` tab auto-lock:** Leaving `Private Space` cuts in **`0ms`** back to the blank Second Lock gate and wipes `MDEK` immediately.
  - **Bottom tab switches & decorative motion:** Zero horizontal tab sliding, zero bouncing springs on PIN pads, and zero idle pulsing badges.

---

## 2. Motion Tokens

### Durations
- `motion.duration.none` — `0ms` (`AppState` privacy veil, `Private` re-lock, bottom tab switch)
- `motion.duration.instant` — `80ms` (LockPad press feedback, Copy → Check icon swap, toggle switch)
- `motion.duration.fast` — `120ms` (Wrong-PIN shake, mask/reveal opacity crossfade, button settle)
- `motion.duration.normal` — `220ms` (Lock → Vault unlock settle, Toast entrance, modal/viewer fade)
- `motion.duration.exit` — `180ms` (Bottom sheet and Toast exit — always faster than enter)
- `motion.duration.sheet` — `260ms` (Bottom sheet slide-up entrance)

### Easing & Geometry
- `motion.easing.standard` — `cubic-bezier(0.2, 0.0, 0.0, 1.0)` (In-place state transitions)
- `motion.easing.decelerate` — `cubic-bezier(0.0, 0.0, 0.2, 1.0)` (Entering sheets, toasts, and vault reveal)
- `motion.easing.accelerate` — `cubic-bezier(0.4, 0.0, 1.0, 1.0)` (Dismissing sheets and toasts)
- `motion.distance.sm` — `8px` (Wrong-PIN horizontal shake amplitude, Toast slide offset)
- `motion.distance.md` — `12px` (Lock → Main Vault settle)
- `motion.scale.press` — `0.97` (`LockPad` keys & CTA press scale)

---

## 3. Core Transition Map

| Interaction | From → To | Timing | Purpose |
|---|---|---|---|
| **Background / inactive switch** | Any unlocked screen → Privacy Veil | **`0ms` instant cut** | Prevent OS app-switcher screenshot leaks |
| **Manual Lock / Leave `Private`** | Unlocked `Private` → Second Lock Gate | **`0ms` instant cut** | Guarantee zero frame residue and immediate `MDEK` wipe |
| **Vault unlock** | Lock Gate → `Banks` / `Logins` | `180–220ms` opacity + `10–12px` settle (`decelerate`) | Calm entry without jarring pop |
| **Wrong PIN (attempts 1–4)** | LockPad dots → Cleared dots + inline error | `120ms` damped horizontal shake (`±8px`, 2 cycles) | Physical rejection cue paired with error copy |
| **1-Tap field copy** | Copy icon → Check icon + Toast | `80ms` icon morph + `200ms` Toast rise (`8px`) | Confirms clipboard update & starts 30s countdown |
| **Mask / reveal secret** | `••••••` → Plaintext Mono value | `100ms` opacity crossfade | Calm in-place reveal with zero layout shift |
| **List row → Detail** | `Banks` / `Logins` → Detail screen | `240ms` native OS stack push | Preserves native edge-swipe back muscle memory |
| **Add / Edit / Delete-Originals** | Screen → Bottom Sheet | `260ms` up (`decelerate`) / `180ms` down (`accelerate`), `200ms` scrim | Keeps underlying list anchored behind scrim |
| **Media tile → Photo viewer** | `Private` grid → Full-screen viewer | `220ms` scale/fade (`RAM-only` bitmap cleared on close) | Visual continuity without disk temp caching |

---

## 4. Accessibility & React Native Rules

- **Reduced Motion (`AccessibilityInfo.isReduceMotionEnabled`):** Disable wrong-PIN shake (use instant border highlight + error copy + error haptic) and swap slide/scale entrances for `120ms` opacity fades. Keep `0ms` Privacy Veil and `Private` re-lock unchanged.
- **Screen Readers:** Announce unlock/sheet state and PIN errors via `AccessibilityInfo.announceForAccessibility`. Motion never conveys state alone.
- **Upload Progress:** Drive progress bars strictly from real encrypted/uploaded byte counts (never simulated indeterminate jumps).
- **Implementation:** Run keypad and sheet gestures on the native UI thread via `react-native-reanimated`, and wire `AppState` `inactive`/`background` listener synchronously at the root shell.
