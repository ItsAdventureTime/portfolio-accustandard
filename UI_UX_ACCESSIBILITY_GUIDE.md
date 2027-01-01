# AccuStandard UI, UX, and Accessibility Guide

**Status:** Active product guide
**Updated:** 2027-01-02
**Scope:** Next.js dashboard shell, overview, shared interaction patterns, and feature modules

This guide records the visual language and interaction contract for the portfolio demo. It follows the design system in [`DESIGN.md`](DESIGN.md) and complements the runtime evidence in [`IMPLEMENTATION_STATUS.md`](IMPLEMENTATION_STATUS.md).

## Brand and visual system

The app uses the inline vector AccuStandard mark from `src/components/brand/AccustandardLogo.tsx`. The mark is local and has no raster dependency. Do not redraw the wordmark or replace it with a generic medical logo.

The visual system is **"The Bound Audit Working Paper"**. The interface reads like a senior auditor's bound working papers: a dark binder-board header with index tabs, warm paper surfaces, one-pixel rules, mono reference codes, and status ticks. There are no shadows, gradients, glass effects, paper textures, or decorative binder rings.

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#fbfbf7` | Application canvas and document surfaces |
| `--color-paper-2` | `#f4f3ed` | Table headers and quiet fills |
| `--color-paper-3` | `#eae8df` | Secondary quiet fills |
| `--color-ink` | `#202622` | Headings and primary copy |
| `--color-ink-2` / `ink-3` / `ink-4` | `#3b453f` / `#55605a` / `#5f6962` | Muted text ramp; ink-4 still clears 4.5:1 on paper-2 |
| `--color-board` / `board-deep` | `#3f4b49` / `#2c3634` | Binder-board header and secondary board surfaces |
| `--color-ledger` / `ledger-deep` | `#2f6b57` / `#1f4d3f` | Verified marks, primary actions, active tabs, agreed states |
| `--color-ledger-soft` | `#e3ede7` | Quiet success fills |
| `--color-oxblood` / `oxblood-deep` | `#8a3a35` / `#6e2c28` | Blocked, overdue, rejected, and attention states |
| `--color-rule` / `rule-strong` | `#d3cfc2` / `#8a8f86` | Dividers, table rules, control borders |

Color supports state but never carries it alone. Every status also has a glyph or written label: agreed `✓`, pending `○`, rejected `✕`, and visible text such as "not required".

### Typography and local fonts

- **Geist** (variable 400-600) handles UI copy and tables.
- **Geist Mono** (variable 400-600) handles document codes, currency, dates, reference margins, and module tabs with tabular numerals.
- Both fonts are vendored in `src/app/fonts/` with SIL OFL 1.1 licenses and provenance records, loaded through `next/font/local`. The app makes zero external font requests.
- Headings cap at weight 600 and non-heading emphasis stays at 500. Do not add eyebrow or kicker text above headings, and keep tracking at -0.04em or looser.

### Shell and responsive composition

- The shell is a single column capped at 1680px. The sticky binder-board header holds the brand plate, index-tab navigation, role selector, search, QBO queue, and tools menu.
- At 1280px and above, the header shows filtered horizontal index tabs. Below that threshold, the header handles overflow and the mobile drawer and bottom navigation take over. The screen reflows at 320px, 640px, and 375px without horizontal overflow.
- Module navigation uses index-tab shapes with 44px height, 3px top corners, 1px rules, and a ledger underline on the active tab.
- The overview action center uses one primary priority card with stacked secondary cards. Preserve this hierarchy instead of reverting to equal metric tiles.
- Mobile bottom navigation keeps the barcode scanner as the single elevated circular action and uses sentence-case labels with at least 44px targets.
- Screen body text starts at 16px, small utility text stays at 12px or above, and all tables supply captions, `scope="col"` headers, tabular figures, and overflow containment.
- The header operations control follows the WAI-ARIA menu-button pattern with stable IDs, `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, arrow-key navigation, Escape and outside-pointer close, and focus return to the trigger.

## Interaction contract

- Action-center cards and queues use role-specific, data-backed counts. Never expose an approval action to a role that cannot perform it.
- Feature headers use one filled primary action, restrained supporting or attention controls, and quiet controls for secondary work. Group infrequent actions in a visible `More actions` or `Operations & tools` disclosure.
- Interactive controls use at least a 44px target. Close buttons, row edit and delete buttons, role selects, and modal actions all meet that floor.
- Every keyboard-focusable control has a visible `:focus-visible` ring. On dark board surfaces, the focus ring uses the board-muted color for contrast.
- Status is communicated with text and structure as well as color. The API status region distinguishes connecting, live, and offline demo states and shows whether the workspace is server-backed or using local preview data.
- Tables and dialogs preserve semantic structures for assistive technology. Use `aria-labelledby` for visible dialog titles and add `aria-describedby` only for short descriptions.
- Respect `prefers-reduced-motion`. Motion may clarify a state change but must never be required to understand or complete an action.
- `AnimeReveal` uses Anime.js 4.5.0 only for non-essential opacity and transform entrance cues and skips animation under reduced motion. Tables, totals, approvals, and audit records do not animate.

### Modal and popup contract

- Use `AccessibleModal` for every blocking dialog, bottom sheet, document preview, and inspector. Do not add hand-built `fixed ... z-50` overlays.
- The Radix Dialog shell provides inert background content, focus containment and restoration, Escape close, safe-area padding, and a scrollable viewport. Every dialog has an accessible title and a visible 44px close or cancel action.
- Modal surfaces use the flat ruled paper sheet style with 1px board borders, 3px corners, and a 44px close control. They become bottom sheets on narrow viewports.
- Use the shared `modal-panel`, `modal-header`, `modal-body`, and `modal-footer` tokens. Do not layer a second rounded card, shadow, or entry animation inside a dialog. Keep headings sentence case and limit each dialog to one visually dominant action.
- Long forms scroll inside `modal-body` and keep the footer action row visible on narrow screens. Document print previews may use the `fullscreen` variant with the same flat paper styling.

### Notification contract

- Use `NotificationCenter` for non-blocking feedback. Every call supplies an explicit `severity` (`info`, `success`, `warning`, or `error`), a concise message, and an optional title. Severity is never inferred from message text.
- Routine success, preview, role, scan, access, and unavailable messages remain non-blocking toasts. User-action results use foreground announcements; low-urgency updates use background announcements. Blocking validation stays inline beside the affected control. Offline mode appears in the persistent status region, not a repeated popup.
- The shared queue deduplicates identical messages, keeps up to 20 pending items, shows four at a time, supports close and swipe dismissal, and uses predictable severity durations. Radix pauses closing on hover, focus, and window blur. The viewport clears the mobile bottom navigation and safe area.
- Inline validation uses a `role="alert"` or `aria-live="assertive"` region and connects the input with `aria-describedby` and `aria-invalid="true"`.
- Use an `alertdialog` only when the user must address an interruption. It needs a visible title, a concise description, modal focus containment, focus restoration, and a visible close or cancel action. Do not dismiss it with a global Enter handler.

### Print and document previews

Quotation and statement of account templates keep their controlled wording, IDs, columns, and totals. On screen they stay inside the modal viewport. In print they switch to pure white with charcoal ink, board rules, and paper-2 header fills, and action controls are hidden.

### Permission and authentication boundary

- `src/lib/permissions.ts` is the shared typed client-side permission model for allowed tabs, operation helpers, approval selectors, reviewable PO targets, and role-scoped navigation counts.
- The role selector is a demo simulation. UI filtering is not backend security. The Go API accepts a valid `X-Demo-Role` only while `APP_ENV=demo`, and protected routes fail closed outside demo mode. Real authentication, sessions, and production authorization remain outside the demo.

## Implementation boundaries

- Preserve API contracts, COSO approval rules, role permissions, and document wording while changing presentation.
- Keep shared tokens and interaction primitives in `src/app/globals.css`. Avoid one-off colors and focus treatments in feature components.
- Keep offline preview data visibly labeled. Offline fallback behavior is not server persistence.
- Use the existing component and primitive layers before adding a UI dependency. New dependencies need an explicit need and validation cost.
- Keep document and monetary formatting null-safe and locale-aware.
- Viewport checks cover 320px, 640px, and desktop widths. Headless browser QA confirmed WCAG AA contrast on key controls, 44px targets, 12px minimum portal text, and no horizontal overflow across all seven roles.

## Review checklist

Before merging a visual or interaction change:

- [ ] Confirm the vector logo and `DESIGN.md` tokens are used.
- [ ] Test desktop and narrow mobile layouts, including table overflow and bottom navigation.
- [ ] Keyboard-test the changed flow: visible focus, logical order, Escape, modal containment, and focus restoration.
- [ ] Verify role-specific counts and actions against seeded or API data.
- [ ] Confirm connected, connecting, and offline states are understandable.
- [ ] Confirm every status keeps a glyph or text label when color is removed.
- [ ] Run `npm run lint && npx tsc --noEmit && npm run build`.
- [ ] Record limitations in `IMPLEMENTATION_STATUS.md`. Lint and build success do not prove backend acceptance or full WCAG conformance.

## Standards and references

- [W3C Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI-ARIA Authoring Practices: Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [WAI-ARIA Authoring Practices: Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
- [WAI-ARIA Alert and Message Dialogs Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)
- [Next.js accessibility guidance](https://nextjs.org/docs/architecture/accessibility)
- [Next.js fonts guide](https://nextjs.org/docs/app/getting-started/fonts)
- [Tailwind v4 theme variables](https://tailwindcss.com/docs/theme)
- [Radix UI accessibility guidance](https://www.radix-ui.com/primitives/docs/overview/accessibility)
- [Anime.js v4 animation API](https://animejs.com/documentation/animation/)

WCAG 2.2 is the conformance target for new UI work. Automated checks cover only part of review; keyboard, responsive, visual, and assistive-technology testing still need manual verification.
