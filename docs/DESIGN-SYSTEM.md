# Design System — Fibbia

Fibbia ships **Dark-first** (`#0A0A0B` canvas) with full **Light mode** parity (`#F7F5F2` canvas), anchored around the locked brand color **`#FF8232`** and verified for WCAG 2.2 AA & Non-Text Contrast (`1.4.11`).

---

## 1. Color Tokens

### Dark Mode (Default)

| Token | Hex | Role |
|---|---|---|
| `bg/canvas` | `#0A0A0B` | Primary app background |
| `bg/surface` | `#121214` | Cards, sheets, tab surfaces |
| `bg/surface-elevated` | `#18181B` | Modals, popovers, elevated sheets |
| `bg/subtle` | `#18181B` | Secondary containers & code chips |
| `bg/brand` | `#FF8232` | Primary CTA fill |
| `bg/brand-pressed` | `#E86E1F` | Pressed state for primary CTA |
| `bg/brand-subtle` | `#2B1508` | Brand highlight wash |
| `text/primary` | `#F6F3EF` | Primary copy & headings |
| `text/secondary` | `#CFC8BE` | Supporting labels & metadata |
| `text/tertiary` | `#9A9185` | Captions & muted labels |
| `text/on-brand` | `#0A0A0B` | Ink on `#FF8232` CTA buttons |
| `text/brand` | `#FF8232` | Links & active brand accents |
| `border/default` | `#2A2A2F` | Card & divider strokes |
| `border/input` | `#6B6B75` | Form input borders |
| `border/strong` | `#3F3F46` | Emphasized strokes |
| `border/focus` | `#FF8232` | Focus indicator |
| `icon/default` | `#9A9185` | Inactive tab & action icons |
| `icon/active` | `#FF8232` | Active tab & primary action icons |

### Light Mode (Full Parity)

> Light mode preserves `#FF8232` for primary CTA fills (paired with `#0A0A0B` ink and a `1px #B84700` edge), and uses **`#B84700`** for interactive brand text, active tabs, switches, and focus rings to exceed WCAG contrast requirements on light surfaces.

| Token | Hex | Role |
|---|---|---|
| `bg/canvas` | `#F7F5F2` | Primary app background |
| `bg/surface` | `#FFFFFF` | Cards, sheets, tab surfaces |
| `bg/surface-elevated` | `#FFFFFF` | Modals & elevated sheets |
| `bg/subtle` | `#EFECE7` | Secondary containers & code chips |
| `bg/brand` | `#FF8232` | Primary CTA fill |
| `bg/brand-pressed` | `#E86E1F` | Pressed state for primary CTA |
| `bg/brand-subtle` | `#FFF3EB` | Brand highlight wash |
| `text/primary` | `#141311` | Primary copy & headings |
| `text/secondary` | `#524D46` | Supporting labels & metadata |
| `text/on-brand` | `#0A0A0B` | Ink on `#FF8232` CTA buttons |
| `text/brand` | `#B84700` | Links & active brand accents |
| `border/default` | `#DFDBD5` | Card & divider strokes |
| `border/input` | `#8C857C` | Form input borders |
| `border/brand-edge` | `#B84700` | `1px` edge definition on Light brand CTAs |
| `border/strong` | `#C7C1B8` | Emphasized strokes |
| `border/focus` | `#B84700` | Focus indicator |
| `icon/default` | `#524D46` | Inactive tab & action icons |
| `icon/active` | `#B84700` | Active tab & primary action icons |

### Semantic Status Tokens

| Status | Light Ink / Fill | Dark Ink / Fill |
|---|---|---|
| **Success** | `#126E42` / `#EAF6EF` | `#34C77B` / `#11291D` |
| **Warning** | `#8A5D00` / `#FDF6DF` | `#E3B341` / `#282110` |
| **Danger** | `#C42B2B` / `#FDECEC` | `#F47A7A` / `#2E1618` |
| **Info** | `#1E5FA8` / `#EDF4FC` | `#6AA9F7` / `#132033` |

---

## 2. Verified Contrast Benchmarks

- `#0A0A0B` ink on `#FF8232` brand CTAs: **8.00:1**
- `#FF8232` text/edges on Dark surfaces (`#0A0A0B`–`#18181B`): **7.16–8.00:1**
- `1px #B84700` button edge (`border/brand-edge`) on Light surfaces: **4.90:1**
- `#B84700` links, active tabs, switches & focus rings on Light (`#F7F5F2`–`#FFFFFF`): **4.90–5.33:1**
- Light input borders (`#8C857C`): **3.09–3.65:1**

---

## 3. Typography & Iconography

- **UI Sans:** `Plus Jakarta Sans`
- **Monospace Secrets:** `JetBrains Mono` with `tabular-nums` (`fontVariant: ['tabular-nums']`) for account numbers, masked card PANs, CVVs, PINs, BVN/NIN, and 2FA backup codes
- **Icon Set:** `phosphor-react-native` (`regular` weight inactive, `fill` weight active)
- **Touch Targets:** Minimum `48x48dp` across keypad keys, copy triggers, reveal toggles, and tab destinations
