# DESIGN.md — VoiceFeed Design System

**Product:** VoiceFeed — AI customer feedback intelligence for small Indian businesses  
**Tagline:** *"Listen. Understand. Improve."*  
**Aesthetic:** Calm, light, precise. Built for busy café, salon, and clinic owners who need clarity at a glance without visual noise.

---

## 1. Non-Negotiable Rules
- **No purple gradients**
- **No glassmorphism** (no `backdrop-blur` frosted cards)
- **No AI sparkles** or decorative AI icons
- **No decorative cards** — every card must hold actionable data or a clear control
- **High contrast** — all body and secondary text must meet WCAG AA (`>= 4.5:1`) against `#F7F9F8` and `#FFFFFF`
- **Tabular numbers** (`tabular-nums`) on all counts, averages, percentages, ratings, dates, and token/cost numbers

---

## 2. Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#F7F9F8` | App background |
| `--bg-surface` | `#FFFFFF` | Cards, tables, inputs, sidebars |
| `--bg-subtle` | `#EEF3F0` | Hover states, subtle table headers, secondary pills |
| `--primary` | `#142235` | Primary buttons, active nav, headings, key emphasis |
| `--primary-hover` | `#1E324D` | Hover state for primary buttons |
| `--accent-green` | `#287A62` | Brand accent, positive sentiment, approved status, primary CTA highlights |
| `--accent-mint` | `#82CDB5` | Soft highlights, chart secondary series, subtle positive badges |
| `--text-primary` | `#172331` | Headings, body copy, primary values |
| `--text-secondary` | `#4A5968` | Labels, metadata, helper text (contrast `>= 6.8:1` on white) |
| `--text-muted` | `#5E6D7C` | Placeholders, captions (contrast `>= 5.0:1` on white) |
| `--border` | `#E7ECE9` | Card borders, dividers, input borders |
| `--status-positive` | `#287A62` | Positive sentiment, approved replies |
| `--status-neutral` | `#4A5968` | Neutral sentiment, draft status |
| `--status-mixed` | `#B45309` | Mixed sentiment, pending human review |
| `--status-negative` | `#B91C1C` | Negative sentiment, serious complaints, failed states |

---

## 3. Typography

- **Font family:** `Inter`, system-ui, -apple-system, sans-serif
- **Numeric style:** `font-variant-numeric: tabular-nums` on `.tabular-nums`
- **Scale:**
  - **Page Title:** `24px` (`1.5rem`), `font-semibold` (`600`), `tracking-tight` (`-0.02em`), `#172331`
  - **Section Heading:** `16px` (`1rem`), `font-semibold` (`600`), `#172331`
  - **KPI Value:** `28px` (`1.75rem`), `font-semibold` (`600`), `tabular-nums`, `#142235`
  - **Body:** `14px` (`0.875rem`), `font-normal` (`400`), `leading-relaxed` (`1.5`), `#172331`
  - **Label / Meta:** `12px` (`0.75rem`), `font-medium` (`500`), `#4A5968`

---

## 4. Spacing & Layout

- **Base unit:** `4px` (`0.25rem`). Standard gaps: `12px`, `16px`, `24px`.
- **Container:** Max width `1200px` centered in the main content area, with `16px` horizontal padding on mobile (`390px`) and `24px–32px` on desktop.
- **Radius:**
  - Cards & containers: `8px` (`rounded-lg`)
  - Buttons, inputs, badges: `6px` (`rounded-md`)
- **Borders & Elevation:** Prefer `1px solid #E7ECE9` with `shadow-none`. Use subtle shadow only for floating dropdowns/dialogs.
- **Mobile (`390px`):**
  - Top bar with VoiceFeed logo and responsive navigation (collapsible menu or clean horizontal/bottom nav without horizontal overflow).
  - Single-column card stacking; tables collapse cleanly or wrap into structured mobile cards.
  - Touch targets minimum `40px` height.

---

## 5. Components

- **Navigation:** Strictly 4 items inside the app: `Overview`, `Reviews`, `Insights`, `Settings`.
- **Buttons:**
  - Primary: `#142235` background, `#FFFFFF` text.
  - Brand / Approve: `#287A62` background, `#FFFFFF` text.
  - Secondary / Outline: `#FFFFFF` background, `1px solid #E7ECE9`, `#172331` text.
  - Destructive: `#B91C1C` text or background for irreversible actions (with confirmation).
- **Badges:** Compact `rounded-md`, `12px` medium text, `1px` border. Always pair color with explicit text labels (never color alone).
- **Charts (Recharts):**
  - Positive: `#287A62`
  - Mint / Secondary: `#82CDB5`
  - Neutral: `#94A3B8`
  - Mixed: `#D97706`
  - Negative: `#B91C1C`
  - Gridlines: `#E7ECE9`, axis text `#4A5968` at `12px`.
- **AI Transparency:** Every generated reply must carry an explicit `"AI-assisted draft"` label, and model confidence must be labelled `"Model-reported confidence (not accuracy)"`.
