# Design System — Fibbia

Fibbia ships **Dark-first** (`#0A0A0B` canvas) with full **Light mode** parity (`#F7F5F2` canvas), anchored around **`#FF8232`** and verified for WCAG 2.2 AA & Non-Text Contrast (`1.4.11`).

> **Rule:** Components consume semantic tokens only — zero hardcoded hex values or arbitrary spacing numbers in screens or UI primitives.

---

## 1. Appearance Policy & `#FF8232` Accessibility Contract

- **User Setting (`Backup & Lock` → `Appearance`):** `Dark (default)` · `System` · `Light`
- **Contrast Guard on `#FF8232`:** `#FF8232` has relative luminance `0.375`, so white (`#FFFFFF`) text on `#FF8232` (`2.47:1`) and raw `#FF8232` text on light paper (`2.27–2.47:1`) fail WCAG AA.
  - **Dark Mode:** `#FF8232` passes natively everywhere (`8.00:1` with `#0A0A0B` button ink; `7.16–8.00:1` for links, active icons, and focus borders on `#0A0A0B`–`#18181B`).
  - **Light Mode:** Primary `#FF8232` CTA buttons pair `#0A0A0B` ink (`8.00:1`) with a `1px` `border/brand-edge` (`#B84700`, `4.90:1` vs `#F7F5F2`). Small links, active tab icons, switches, and focus rings in Light mode shift to **`#B84700` (`4.90–5.33:1`)**.
- **Meaning vs. Decoration:** `#FF8232` marks primary CTAs, active navigation, and focus indicators only. Warnings shift to golden-ochre (`#8A5D00` / `#E3B341`) with explicit warning icons so alerts never mimic primary buttons.

---

## 2. Primitive Ramps

### Brand Ramp (`brand/*`)

| Token | Hex | Role |
|---|---|---|
| `brand/50` | `#FFF3EB` | Light subtle brand wash |
| `brand/300` | `#FFB180` | Soft accent highlight |
| `brand/400` | `#FF9A5C` | Soft dark highlight / hover tint |
| `brand/500` | `#FF8232` | Primary brand CTA fill & Dark interactive accent |
| `brand/600` | `#E86E1F` | Pressed primary CTA fill |
| `brand/700` | `#B84700` | Accessible Light text link, active icon, switch, focus & button edge |
| `brand/950` | `#2B1508` | Dark subtle active chip wash |

### Neutrals (`neutral/*` & `bone/*`)

| Token | Hex | Role |
|---|---|---|
| `neutral/0` | `#FFFFFF` | Light card/grouped surface & sheet backdrop |
| `neutral/50` | `#F7F5F2` | Light canvas (warm mineral paper) |
| `neutral/100` | `#EFECE7` | Light subtle fill, search bar & pressed rows |
| `neutral/200` | `#DFDBD5` | Light hairline border (`border/default`) |
| `neutral/300` | `#C7C1B8` | Light emphasized/disabled stroke (`border/strong`) |
| `neutral/500` | `#9A9185` | Dark caption/tertiary text (`6.1:1` on `#121214`) & default icons |
| `neutral/600` | `#524D46` | Light secondary/tertiary text (`7.3:1` on `#F7F5F2`) & default icons |
| `neutral/700` | `#3F3F46` | Dark strong stroke (`border/strong`) |
| `neutral/750` | `#2A2A2F` | Dark hairline border (`border/default`) |
| `neutral/800` | `#18181B` | Dark elevated surface & subtle fill |
| `neutral/900` | `#121214` | Dark grouped surface, inputs & tab bar |
| `neutral/950` | `#0A0A0B` | Dark canvas, `text/on-brand`, and `bg/privacy-veil` |
| `bone/50` | `#F6F3EF` | Dark primary ink (`text/primary`) |
| `bone/200` | `#CFC8BE` | Dark secondary ink (`text/secondary`) |

---

## 3. Semantic Color Tokens (Dark Default + Light Parity)

| Semantic Token | Dark Value | Light Value | Role & Contrast |
|---|---|---|---|
| `bg/canvas` | `#0A0A0B` | `#F7F5F2` | Primary screen backdrop |
| `bg/surface` | `#121214` | `#FFFFFF` | Grouped lists, cards, inputs, bottom tab bar |
| `bg/surface-elevated` | `#18181B` | `#FFFFFF` | Bottom sheets, popovers, pressed keypad keys |
| `bg/subtle` | `#18181B` | `#EFECE7` | Sticky search bar, masked chips, subtle presses |
| `bg/brand` | `#FF8232` | `#FF8232` | Primary CTA fill (always paired with `#0A0A0B` ink → `8.00:1`) |
| `bg/brand-pressed` | `#E86E1F` | `#E86E1F` | Pressed CTA state |
| `bg/brand-subtle` | `#2B1508` | `#FFF3EB` | Brand highlight wash |
| `bg/scrim` | `rgba(0,0,0,0.68)` | `rgba(10,10,11,0.45)` | Modal / bottom-sheet backdrop |
| `bg/privacy-veil` | `#0A0A0B` | `#0A0A0B` | Instant `AppState` privacy veil (always opaque near-black) |
| `text/primary` | `#F6F3EF` | `#141311` | Headings, record titles, copied values |
| `text/secondary` | `#CFC8BE` | `#524D46` | Supporting labels, handles, helper copy |
| `text/tertiary` | `#9A9185` | `#524D46` | Captions, section headers, timestamps |
| `text/on-brand` | `#0A0A0B` | `#0A0A0B` | Ink on `#FF8232` CTAs (`8.00:1`; never `#FFFFFF`) |
| `text/brand` | `#FF8232` | `#B84700` | Text links, active tab labels (`7.16–8.00:1` Dark / `4.90–5.33:1` Light) |
| `text/danger` | `#F47A7A` | `#C42B2B` | Destructive actions & inline PIN/validation errors |
| `border/default` | `#2A2A2F` | `#DFDBD5` | Decorative section and inset row dividers |
| `border/input` | `#6B6B75` | `#8C857C` | Interactive input & checkbox outlines (`3.09–3.65:1` Light, WCAG 1.4.11) |
| `border/brand-edge` | `transparent` | `#B84700` | `1px` edge definition on Light `#FF8232` buttons (`4.90:1`) |
| `border/strong` | `#3F3F46` | `#C7C1B8` | Emphasized containers & outer sheet edges |
| `border/focus` | `#FF8232` | `#B84700` | `2px` active input / keyboard focus indicator |
| `icon/default` | `#9A9185` | `#524D46` | Inactive tab & row trailing icons |
| `icon/active` | `#FF8232` | `#B84700` | Active tab (`Fill`), active switches & toggles |

### Semantic Status Tokens

| Status | Light Ink / Subtle Bg | Dark Ink / Subtle Bg | Use |
|---|---|---|---|
| **Success** | `#126E42` / `#EAF6EF` | `#34C77B` / `#11291D` | Verified recovery, up-to-date backup, copy feedback |
| **Warning** | `#8A5D00` / `#FDF6DF` | `#E3B341` / `#282110` | Backup drift (*N changes not backed up*), matching-PIN notice |
| **Danger** | `#C42B2B` / `#FDECEC` | `#F47A7A` / `#2E1618` | PIN cooldown, failed decrypt, permanent delete |
| **Info** | `#1E5FA8` / `#EDF4FC` | `#6AA9F7` / `#132033` | OS-specific explanations (e.g., iOS Recently Deleted) |

---

## 4. Spacing, Touch Targets & Radius

**Grid:** `4px` micro base for high-frequency `Banks` / `Logins` retrieval · `8px` structural rhythm across sections, Lock screens, and Private Space.

| Token | Value | Use |
|---|---|---|
| `space/1` | `4px` | Micro icon-to-badge gap, tight label stack |
| `space/2` | `8px` | Photo grid gutter, icon-to-label gap, label-to-input gap |
| `space/3` | `12px` | Compact list row vertical padding, keypad grid gap |
| `space/4` | `16px` | Screen horizontal gutter, card padding, form field gap |
| `space/5` | `20px` | Bottom sheet horizontal padding |
| `space/6` | `24px` | Section separation (e.g. Shareable vs Confidential split), modal padding |
| `space/8` | `32px` | Lock screen header-to-PIN-dots spacing |
| `space/12` | `48px` | Major vertical breathing (empty state centering) |

### Component Sizing & Touch Targets

| Token | Value | Use |
|---|---|---|
| `size/touch-min` | `48px` | Mandatory `48x48dp` minimum hit area on Copy, Reveal, and Header Lock buttons |
| `size/row-min` | `56px` | Compact row height (`Banks`, `Logins`, Settings) |
| `size/input` | `48px` | Text inputs and sticky Search Bar height |
| `size/button` | `48px` | Primary and Secondary CTAs |
| `size/keypad-key` | `64px` | `LockPad` numeric key diameter (`>= 56px` thumb comfort) |
| `size/tab-bar` | `60px` | Bottom tab bar height (+ OS safe-area bottom inset) |

### Radius & Nested Radius Contract

| Token | Value | Use |
|---|---|---|
| `radius/xs` | `6px` | Inline 2FA backup code chips, status pills |
| `radius/sm` | `8px` | Copy buttons, Private media `1:1` tiles |
| `radius/md` | `12px` | Inputs, search bar, CTAs, Grouped List Blocks |
| `radius/lg` | `16px` | Backup status panels, confirmation modals |
| `radius/xl` | `24px` | Top corners of Bottom Sheets |
| `radius/full` | `9999px` | PIN dots, keypad keys, floating copy-countdown toast pill |

> **Nested Radius Rule:** `Inner Radius = Outer Radius - Padding` (e.g., `16px` container with `8px` gap uses `8px` inner corners).

---

## 5. Typography Scale (2 Open-Source Families)

- **UI Sans:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700` — SIL OFL)
- **Monospace Secrets:** `JetBrains Mono` (`400`, `500` — SIL OFL) with `fontVariant: ['tabular-nums']` so digits align cleanly and `0`/`O` and `1`/`l` never look ambiguous

| Role | Size / Line-Height | Weight | Tracking | Face | Use |
|---|---|---|---|---|---|
| `Display` | `28px / 34px` (`1.21`) | `Bold 700` | `-0.02em` | UI | Onboarding titles, empty-state display headings |
| `Title` | `20px / 25px` (`1.25`) | `SemiBold 600` | `-0.01em` | UI | Top screen header (`Banks`, `Logins`, `Private`, `Backup`) |
| `Section` | `16px / 22px` (`1.38`) | `SemiBold 600` | `0` | UI | Group headings, bottom sheet titles |
| `Body` | `15px / 22px` (`1.47`) | `Regular 400` | `0` | UI | Helper text, inline errors, settings copy |
| `Body Strong` | `15px / 22px` (`1.47`) | `Medium 500` | `0` | UI | List titles (bank/platform name), button labels |
| `Mono Secret` | `15px / 22px` (`1.47`) | `Medium 500` | `+0.02em` | Mono (`tnum`) | Account numbers, passwords, CVV, PIN, BVN/NIN, 2FA codes |
| `Label` | `13px / 18px` (`1.38`) | `Medium 500` | `0` | UI | Field labels, tab bar labels, Copy button text |
| `Caption` | `12px / 16px` (`1.33`) | `Medium 500` | `+0.01em` | UI | Secondary metadata, `"Fibbia Secure Numeric Keypad"`, timestamps |

---

## 6. Iconography (`phosphor-react-native`, MIT)

Use **`regular`** weight across default UI and **`fill`** weight strictly for selected bottom tabs and active lock/pin states. Never place decorative colored circles behind list or navigation icons.

| Surface / Action | Regular (Default) | Fill (Active / Confirm) | Size |
|---|---|---|---|
| `Banks` tab | `Bank` | `Bank` | `24px` |
| `Logins` tab | `Key` | `Key` | `24px` |
| `Private` tab | `LockKey` | `LockKey` | `24px` |
| `Backup & Lock` tab | `ShieldCheck` | `ShieldCheck` | `24px` |
| Header Instant Lock | `LockSimple` | — | `20px` inside `48x48dp` hit box |
| Copy / Confirm | `Copy` | `Check` | `20px` |
| Reveal / Hide secret | `Eye` / `EyeSlash` | — | `20px` |
| Add (`+`) | `Plus` | — | `20px` |
| Search | `MagnifyingGlass` | — | `18px` |
| Pin / Favorite | `PushPin` | `PushPin` | `18px` |
| Keypad Biometric | `Fingerprint` | — | `24px` |
| Keypad Backspace | `Backspace` | — | `24px` |
| Warning / Drift | `WarningCircle` | `WarningCircle` | `18px` |

---

## 7. Elevation, Five Surfaces & Interaction Rules

| Tier | Dark Mode (Default) | Light Mode | Components |
|---|---|---|---|
| **0 · Flat** | `#121214` + `1px` `#2A2A2F` | `#FFFFFF` + `1px` `#DFDBD5` | Grouped List Blocks, inputs, bottom tab bar |
| **1 · Raised** | `#18181B` + `1px` `#3F3F46` | `0 2px 8px rgba(10,10,11,0.08)` | Floating `30s` copy-countdown toast pill |
| **2 · Overlay** | `#18181B` + `bg/scrim` | `0 10px 28px rgba(10,10,11,0.16)` | Bottom sheets & confirmation modals |

### Purpose-Built Surfaces (Eliminates Card Soup)

1. **Grouped List Block:** `bg/surface`, `radius/md`, `1px` `border/default`, internal `1px` dividers inset `16px` from the left.
2. **Search Bar:** `bg/subtle`, `radius/md`, `48px` height, sticky under `Banks` and `Logins` headers.
3. **LockPad Grid:** Borderless `3x4` grid of `64x64px` keys on `bg/canvas`, shared by Main Vault Lock and Second Lock with distinct titles.
4. **Media Grid Tile:** `1:1` square tile, `radius/sm` (`8px`), `8px` gutter, zero border, zero shadow.
5. **Status Banner / Backup Panel:** `bg/surface` (or semantic subtle tint on drift/error), `radius/lg`, `16px` padding, 1 icon + message + 1 CTA.

### Component & Responsive Invariants

- **5 Component States:** Every interactive control specifies `Default`, `Pressed` (`scale 0.97`, `< 80ms`), `Focus` (`2px` `border/focus`), `Disabled` (inline reason), and `Loading` (real count or brief inline indicator).
- **3-Level Row Cap:** `Banks` rows show only Bank Name + Label, masked `•••• 7890`, and 1-tap `Copy`; `Logins` rows show Platform Name, `@handle`/email, and 1-tap `Copy`. Detail screens split `Shareable details` from masked `Private credentials` with a `24px` vertical gap.
- **Small Screens & Dynamic Type:** Compact viewports (`360x780` / `375x667`) keep `LockPad` within thumb reach (`>= 12px` key gap), and rows wrap labels cleanly above the `Copy` action up to `1.35x` font scale without clipping.
