# Product

## Register

product

## Users

Logged-in members of a Korean-language community board ("PostBoard"). They arrive
to read, write, edit, and discuss posts — short reading-and-writing sessions, often
on mobile, often returning daily. Secondary audience: developers using this repo as
a reference client for a Spring backend, so the UI doubles as an example of
production-grade frontend craft.

## Product Purpose

A focused posts board: browse a feed, read a post with its comments, author and edit
your own posts, manage a lightweight profile, and authenticate. Success is the
interface getting out of the way — a member can find a post, read it, and reply
without friction or visual noise. As a reference implementation, every screen should
also read as a clean, idiomatic example others can trust and copy.

## Brand Personality

Clean, trustworthy, friendly. Three words: **clear, calm, approachable.** The voice is
warm, plain Korean (existing copy uses friendly "-요" endings). The visual language is a
restrained, Toss-style product aesthetic — a confident blue for action, generous
whitespace, soft rounded surfaces — that feels reliable and unflashy. The UI never
shouts, never gamifies, and never decorates for its own sake.

## Anti-references

- **Social-feed dopamine UI.** No like-count theatrics, no badges-everywhere, no
  endless identical card grids competing for attention.
- **Generic AI dashboard.** No gradient text, no decorative glass cards, no per-section
  uppercase eyebrows, no template-y SaaS scaffolding.
- **Dense admin-console clutter.** This is a calm reading-and-writing surface, not a
  data-heavy control panel; resist cramming.

## Design Principles

1. **Text is the product.** Typography and reading comfort win over chrome. Optimize
   line length, contrast, and rhythm before adding any decoration.
2. **One confident accent, used sparingly.** The brand blue carries primary actions and
   "you are here"; everything else is ink on near-white. Color earns attention by being rare.
3. **Earned familiarity.** Standard affordances for standard tasks — a member should
   never have to learn a custom control. The tool disappears into reading and writing.
4. **Every state designed.** Loading (skeletons), empty (teaches the next step), error,
   focus, and disabled are first-class, not afterthoughts.
5. **Practice what you preach.** As a reference client, the visible craft is part of the
   deliverable — consistent semantic tokens, accessible by default.

## Design System

The visual system is intentional and already in place; treat it as the source of truth,
not something to reinvent:

- **Color:** semantic tokens in [src/styles.css](src/styles.css) — `brand-*` (Toss
  Blue `#3182f6`), `surface-*`, `content-*`, and `danger` / `success`. Reference tokens,
  not raw hex, in new work.
- **Type:** Plus Jakarta Sans for Latin, with a system fallback covering Korean;
  `letter-spacing: -0.01em`, tight tracking on headings.
- **Surfaces:** white panels on an `#f9fafb` page, soft `rounded-xl`/`rounded-2xl`
  radii, hairline `border-subtle` dividers, a `max-w-4xl` app shell with readable
  prose constrained to `max-w-prose`.

## Accessibility & Inclusion

Target WCAG 2.1 AA. Body text ≥ 4.5:1, large text ≥ 3:1; the blue primary and semantic
fills carry white text. Visible focus rings on every interactive element (keyboard-
navigable via Radix + native controls). Honor `prefers-reduced-motion` (global reduce
rule in `styles.css`). Don't encode meaning in color alone — pair status color with text
or icon.
