# AccuStandard UI, UX, and Accessibility Guide

**Status:** Active product guide
**Updated:** 2027-01-03
**Scope:** Next.js shell, Dashboard, Purchasing and receiving, shared interaction patterns, and feature modules

This guide records the visual language and interaction contract for the portfolio demo. It follows [`DESIGN.md`](../DESIGN.md).

## Brand and visual system

The app uses the inline vector AccuStandard mark from `src/components/brand/AccustandardLogo.tsx`, a clean vector copy of the client's real logo approved by the user. Place it only on white, keep it at least 150px wide, and use the `℞` symbol (`src/app/icon.svg`) for the app icon. Never add a real tax number, phone number, email, or street address.

The visual system is **"Supply shelf"**: drawn products on a navy shelf, a cool white page (`#f1f4fc`), a solid blue side menu, white panels without borders, and plain workflow words. Printed documents keep the company letterhead. [`DESIGN.md`](../DESIGN.md) lists every color, size, and drawing rule. The ones that matter most in a review:

| Token | Value | Use |
| --- | --- | --- |
| `--color-ground` / `canvas` | `#f1f4fc` / `#ffffff` | Page background, and panels, fields, and dialogs on it |
| `--color-brand-blue` | `#2f4199` | Side menu, primary buttons, links, record numbers, focus ring |
| `--color-brand-navy` | `#1b2a6b` | Titles, table head text, the shelf |
| `--color-brand-red` | `#e51d24` | Logo and the line under it only (never text or errors) |
| `--color-head` / `selected` | `#dfe6fa` / `#e7ebf9` | Table heads, and open or selected records |
| `--color-ink` / `ink-muted` | `#151a2d` / `#535b75` | Primary text, and labels and helper text |
| `--color-problem`, `waiting`, `done` | `#9f1219`, `#7a4b00`, `#17603a` | Status words |

Product drawings use the cap colors that laboratories know. They are hidden from screen readers and never carry a status.

Color supports state but never carries it alone. Every status is written in words through `src/lib/workflow.ts`.

### Typography and local font

- **Archivo** (variable `wght` 100–900, `wdth` 62–125, SIL OFL 1.1) handles all UI copy, tables, headings, and figures, including `₱` (`U+20B1`) and tabular numerals (`font-variant-numeric: tabular-nums`).
- Vendored in `src/app/fonts/Archivo-Variable.woff2` with license and provenance records and loaded through `next/font/local`. The app makes zero requests to Google Fonts.
- Page titles use 36/40px (28/32px on phones) at weight 750 and width 92%; section titles use 22/28px at weight 700 and width 92%; body text starts at 16px; table cells use 14/20px (15px in phone cards); nothing is smaller than 12px.
- Use sentence case everywhere. Avoid uppercase labels, wide tracking, or monospace codes.

### Shell and responsive composition

- **Desktop navigation (≥ 1024px):** 240px sticky blue side menu (`SideNav.tsx`) with the logo on a white block. It is driven by `src/lib/navigation.ts`, with `<a href="?view=...">` links, `aria-current="page"`, hidden zero counts, hidden empty groups, and spoken labels for counts.
- **Page head:** Command search button, `More tools` menu, role selector, and the connection state in words (`connecting`, `live data`, or `sample data`). A note explains sample data while the API is unreachable, alongside a polite `aria-live="polite"` status region for connection transitions.
- **Mobile navigation (< 1024px):** White page head with the logo, a menu dialog (`MobileNavDrawer.tsx`) that is a bottom sheet on phones and a left panel from 640px, and a 5-item bottom bar (`BottomNav.tsx`) with 12px labels. The active item has a tinted field behind its icon and bold text. **More** carries the mark, and says so to screen readers, for screens without their own place in the bar.
- **URL and focus management:** Screens read `?view=` via `useSearchParams` (wrapped in `<Suspense>`) and update history with `window.history.pushState` / `replaceState`. Screen changes, including Back and Forward, move focus to the page title. Tabs and filters are kept in the address through `useUrlChoice` in `src/lib/useUrlState.ts`. Typed search text is not, because it may hold a client name. `page.tsx` renders the only `<title>` element, so direct links and reloads show the right title. Forbidden URLs fall back to the role's first permitted screen.
- **Responsive tables:** Desktop tables sit in white 14px-radius panels with 40px headers and 54px rows. Below 1024px, every table becomes white cards, and **More details** opens the less urgent facts. From 1024px, table heads stay in view while the page scrolls, and the least urgent columns move into the detail row at 1535, 1439, and 1279px. Two Dashboard lists that need no decision are compact rows on phones.

## Interaction contract

- **Control targets:** Interactive controls (`button`, `select`, `input`, `textarea`) have a 36px minimum height with a mouse and 44px on coarse pointers and on every screen below 768px. Short links use `.lh-tap` to reach 44px.
- **Focus visibility:** `:focus-visible` renders a 2px `brand-blue` outline with a 2px offset. On navy or blue fills, add a 2px white inner ring. `html` sets `scroll-padding` for the sticky header and table head, and for the bottom bar below 1024px, so focused elements are never obscured (WCAG 2.2, 2.4.11).
- **Menus and sorting:** `More tools` follows the WAI-ARIA menu-button pattern (arrow keys, Home/End, Escape, outside click, focus restore). Sortable table headers follow the WAI-ARIA APG sortable table pattern (`<button>` inside `<th>`, `aria-sort` and sort arrow on the active column only).
- **Approval path:** `ApprovalPath` is an ordered list. Every stop has its name and its state in text, so the line and its colors repeat what the words say.
- **Approvals and rejections:** Approval happens in one click from an expanded detail row (or mobile card), never from a status label. Rejection requires confirmation in `ConfirmDialog` (`role="alertdialog"`). Both buttons disable while the request runs, and focus then moves to the decided record, the next record, or the page title. After a failed request, focus returns to the button. Dialogs return focus to the control that opened them (`useDialogFocusReturn`).
- **Motion:** Follow the motion table in [`DESIGN.md`](../DESIGN.md). With `prefers-reduced-motion: reduce`, nothing moves and only short fades and color changes remain.

### Modal and notification contracts

- Use `DialogFrame` (Radix Dialog) for every blocking dialog and print preview, and `ConfirmDialog` for decisions that cannot be undone. With a mouse, focus starts in the first field; on touch screens it stays on the dialog, so the keyboard does not cover it. Dialogs use 14px corners, no border, and a shadow.
- Use `NotificationCenter` (Radix Toast) for non-blocking feedback with explicit severity (`info`, `success`, `warning`, `error`). Form errors use one `role="alert"` message above the fields.

### Print templates

Quotation and statement of account templates keep their controlled layout, wording, columns, and totals while using the vector logo, Archivo font, and letterhead colors. Action controls carry `.no-print`.

## Review checklist

Before merging a visual or interaction change:

- [ ] Confirm the vector logo, product drawings, and local Archivo font render with zero requests to Google Fonts.
- [ ] Check that a new product has a drawing, or that the plain box fits it.
- [ ] Check desktop (1440×900) and mobile (375×812, 320px) layouts for zero horizontal scroll.
- [ ] Verify all seven roles see only permitted screens in the side menu, drawer, and command palette, and forbidden `?view=` links fall back.
- [ ] Test Back, Forward, and reload on `?view=` URLs, with a filter set, by clicking. Chrome skips history entries that a script created without a click.
- [ ] Keyboard-test menus, expanding rows, sortable headers, and dialogs; verify focus is visible and not obscured behind the header.
- [ ] Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `cd backend && go vet ./... && go test ./...`.
- [ ] Record only checks that actually ran.

## Standards and references

- [W3C Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI-ARIA Authoring Practices: Sortable Table Example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)
- [WAI-ARIA Authoring Practices: Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [WAI-ARIA Authoring Practices: Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
- [Next.js fonts guide](https://nextjs.org/docs/app/getting-started/fonts)
- [Tailwind v4 theme variables](https://tailwindcss.com/docs/theme)
