---
name: PostBoard
description: A calm Korean community-board client where reading and writing stay frictionless.
colors:
  brand-50: "#eaf2fe"
  brand-500: "#3182f6"
  brand-600: "#1b64da"
  brand-700: "#1957c2"
  surface: "#ffffff"
  surface-page: "#f9fafb"
  surface-muted: "#f2f4f6"
  surface-hover: "#e8ecef"
  border-subtle: "#e5e8eb"
  content-primary: "#191f28"
  content-secondary: "#4e5968"
  content-tertiary: "#8b95a1"
  content-placeholder: "#b0b8c1"
  danger: "#f04452"
  danger-soft: "#feebec"
  danger-muted: "#fef1f2"
  danger-strong: "#c0303a"
  success: "#00bf40"
  success-soft: "#e6f9ee"
  success-strong: "#0a7c2f"
  warning: "#ff9500"
  warning-soft: "#fff4e5"
  warning-strong: "#ff9500"
  like: "#f04452"
  like-soft: "#feebec"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  3xl: "40px"
  4xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.brand-500}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "0 24px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.brand-600}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    height: "56px"
  button-secondary:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.content-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "0 20px"
    height: "48px"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.content-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "36px"
  input-default:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.content-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "56px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.content-primary}"
    rounded: "{rounded.2xl}"
    padding: "24px"
  badge-default:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.content-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "4px 8px"
---

# Design System: PostBoard

## 1. Overview

**Creative North Star: "The Quiet Reading Desk"**

PostBoard is a restrained product UI for short Korean-language reading and writing sessions. The system should feel like a clean desk with only the current post, reply, and next action in view: white surfaces, a soft page background, confident blue actions, and copy that speaks plainly in friendly Korean.

The visual system rejects social-feed dopamine, generic AI dashboard decoration, and dense admin-console clutter. Familiar controls are a feature. Buttons, form fields, cards, and navigation must disappear into the task rather than ask for attention.

**Key Characteristics:**

- `max-w-4xl` app shell with readable prose constrained to `max-w-prose`.
- White content surfaces on a very light page background.
- Toss Blue accent used sparingly for primary action and focus.
- Rounded, touch-friendly controls without decorative chrome.
- Every loading, empty, error, focus, and disabled state has a designed treatment.

## 2. Colors

The palette is a restrained product palette: ink on near-white, one blue accent, and quiet semantic fills for feedback.

### Primary

- **Toss Action Blue** (`brand-500`): The only primary accent. Use it for primary CTAs, brand mark fills, focus borders, and links that represent action.
- **Pressed Action Blue** (`brand-600`, `brand-700`): Hover and active states for the primary action. Do not use these darker blues as decorative section color.
- **Action Wash** (`brand-50`): A rare supporting tint for blue-adjacent feedback or selected states when a full primary fill would be too loud.

### Neutral

- **Desk Surface** (`surface`): The base content panel and card color.
- **Page Mist** (`surface-page`): The app background. It separates the reading column from the browser edge without looking like a dashboard canvas.
- **Muted Control Fill** (`surface-muted`): Secondary buttons, inputs, skeleton bars, inactive pills, and quiet metadata containers.
- **Hairline Divider** (`border-subtle`): Section separators and panel dividers. It should read as structure, not decoration.
- **Reading Ink** (`content-primary`): Body copy, titles, important metadata.
- **Secondary Ink** (`content-secondary`): Supporting text and inactive controls.
- **Tertiary Ink** (`content-tertiary`): Icons, timestamps, and lowest-priority metadata only.

### Tertiary

- **Success Green** (`success`, `success-soft`): Completed feedback, success toasts, and positive badges.
- **Warning Amber** (`warning-strong`, `warning-soft`): Warning badges only; avoid turning normal state into amber.
- **Danger Red** (`danger`, `danger-soft`, `danger-muted`): Destructive actions, invalid fields, and error panels.
- **Like Red** (`like`, `like-soft`): Heart state only. It intentionally preserves the red-heart convention without reusing danger semantics.

### Named Rules

**The One Accent Rule.** Blue earns attention by being rare. If more than one major element per screen is blue, the hierarchy is probably broken.

**The No Gray Drift Rule.** Use the semantic content tokens, not ad-hoc slate or gray utility colors, for app surfaces. `home-page.tsx` currently contains slate demo styling; do not copy that pattern into the board UI.

## 3. Typography

**Display Font:** Plus Jakarta Sans with system sans fallback.
**Body Font:** Plus Jakarta Sans with system sans fallback.
**Label/Mono Font:** Plus Jakarta Sans; no separate mono or display family.

**Character:** One clear sans family carries the product. The system uses weight, spacing, and line height instead of font-pairing drama.

### Hierarchy

- **Display** (700, `32px`, `1.3`): Long-form post titles only. Keep titles readable and allow wrapping.
- **Headline** (700, `28px`, `1.25`): Route-level headings such as login, register, profile, and posts index.
- **Title** (700, `20px`, `1.35`): Section headers inside panels and forms.
- **Body** (400, `15px`, `1.7`): Default UI body, form copy, post previews, and comment text. Long post content can step to `16px` with `1.8` line-height.
- **Label** (600, `13px`, `1.35`): Form labels, metadata chips, sort tabs, and compact controls.

### Named Rules

**The Text-Is-The-Product Rule.** Reading comfort wins over ornament. Preserve generous line height, keep prose columns narrow, and never hide post text inside dense card grids.

**The Fixed Product Scale Rule.** Do not use viewport-fluid type for product screens. Use the extracted fixed sizes so mobile and desktop preserve a stable rhythm.

## 4. Elevation

Depth is mostly tonal, not shadowed. Standard panels and list items sit flat on the page with rounded corners and dividers. Shadows are reserved for auth shells, dialogs, and toasts where the surface genuinely floats above the task.

### Shadow Vocabulary

- **Auth Float** (`0 2px 12px rgba(0,0,0,0.04)`): Subtle lift for the centered login/register panel.
- **Dialog Lift** (`0 8px 32px rgba(0,0,0,0.12)`): Modal confirmation panel above a dark scrim.
- **Toast Lift** (`0 8px 24px rgba(0,0,0,0.08)`): Temporary notification surfaces.

### Named Rules

**The Flat-At-Rest Rule.** Feed cards, detail panels, forms, and profile sections stay shadowless at rest. Use background, spacing, and `border-subtle` to create structure.

## 5. Components

### Buttons

- **Shape:** Soft rounded controls (`12px` default, `8px` compact).
- **Primary:** Toss Action Blue fill with white text, 600 weight, `56px` large height. Hover moves to `brand-600`; active moves to `brand-700`.
- **Hover / Focus:** Color changes only, with a `4px` blue focus ring at `20%` opacity. Do not add transform or shadow.
- **Secondary / Ghost / Danger:** Secondary uses muted fill and reading ink. Ghost is transparent until hover. Danger uses red fill only for destructive confirmation.

### Chips

- **Style:** Compact `12px` bold labels with `6px` radius and quiet fills.
- **State:** Sort tabs use a pill shape; the selected tab is `content-primary` on `surface`, not blue, so blue remains reserved for primary action.

### Cards / Containers

- **Corner Style:** App panels use `16px` radius; compact repeated controls may use `12px`.
- **Background:** White `surface` on `surface-page`.
- **Shadow Strategy:** Shadowless by default; see Elevation for exceptions.
- **Border:** Prefer hairline section dividers inside panels over outer card borders.
- **Internal Padding:** `24px` for list cards, `32px` for reading/detail sections, `40px` for auth panels, `48px` for empty states.

### Inputs / Fields

- **Style:** Muted fill, transparent border, `56px` height, `12px` radius, `15px` text.
- **Focus:** White surface with `brand-500` border; keep the focus visible and calm.
- **Error / Disabled:** Invalid fields use red border and `danger-bg`; disabled fields reduce opacity and block cursor. Pair every color state with visible text.

### Navigation

- **Style:** Sticky top header with translucent white surface, hairline bottom border, and `backdrop-blur`.
- **Typography:** Bold compact logo, ghost buttons for navigation and account actions.
- **Mobile Treatment:** Keep the brand mark visible and hide secondary labels behind icons when width is tight.

### Dialogs And Toasts

- **Dialog:** Centered `360px` max-width panel, `16px` radius, dark scrim, and explicit cancel/confirm actions.
- **Toast:** Bottom-right on desktop, centered on small screens, semantic tint with icon plus text. Close buttons require accessible labels.

## 6. Do's and Don'ts

### Do:

- **Do** use `brand-500` only for primary actions, focus, links, and the logo mark.
- **Do** keep the app shell at `max-w-4xl` with `20px` horizontal page padding, and constrain long prose to `max-w-prose`.
- **Do** use skeleton states in `surface-muted` for loading lists instead of centered spinners when content shape is known.
- **Do** design empty and error states with a next action, such as `게시글 작성` or `다시 시도`.
- **Do** keep Korean UI copy short, direct, and friendly with existing "-요" endings.

### Don't:

- **Don't** create **Social-feed dopamine UI**: no like-count theatrics, badge clutter, or endless identical card grids competing for attention.
- **Don't** create a **Generic AI dashboard**: no gradient text, glass cards, decorative section eyebrows, purple-blue gradients, or template SaaS scaffolding.
- **Don't** create **Dense admin-console clutter**: this is a calm reading-and-writing surface, not a metrics console.
- **Don't** copy ad-hoc slate utility palettes from isolated demo pages into board, auth, or profile screens.
- **Don't** put borders and wide soft shadows on the same resting card. Pick tonal layering first.
- **Don't** use `border-left` or `border-right` accent stripes, nested cards, or oversized `32px+` card radii.
