---
name: AccuStandard Medical ERP & Supply Chain Dashboard
description: Company letterhead design system for daily medical supply chain and finance operations.
colors:
  brand-blue: "#2f4199"
  brand-navy: "#1b2a6b"
  brand-red: "#e51d24"
  ink: "#151a2d"
  ink-muted: "#535b75"
  canvas: "#ffffff"
  canvas-tint: "#f3f5fb"
  selected: "#e7ebf9"
  line: "#d9deee"
  line-control: "#7c86a5"
  problem: "#9f1219"
  problem-tint: "#fdecec"
  waiting: "#7a4b00"
  waiting-tint: "#fff3d6"
  done: "#17603a"
  done-tint: "#e6f4ec"
typography:
  page-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    fontStretch: "88%"
    lineHeight: "2rem"
  section-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    fontStretch: "88%"
    lineHeight: "1.5rem"
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.5rem"
  cell:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  table-head:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: "1.125rem"
rounded:
  control: "3px"
  table: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand-blue}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    minHeightMouse: "36px"
    minHeightTouch: "44px"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.line-control}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    minHeightMouse: "36px"
    minHeightTouch: "44px"
  table-header:
    backgroundColor: "{colors.brand-navy}"
    textColor: "#ffffff"
    height: "36px"
  table-row:
    backgroundColor: "{colors.canvas}"
    borderBottomColor: "{colors.line}"
    height: "46px"
  table-row-selected:
    backgroundColor: "{colors.selected}"
---

# Design system: AccuStandard Medical ERP & Supply Chain Dashboard

## Overview

**Visual direction: "Company letterhead"**

AccuStandard is designed for daily staff who approve purchase orders, receive stock, match vendor invoices, and release payments. The interface follows the company's letterhead: white paper (`#ffffff`), the vector AccuStandard logo at the top left, a blue-and-red double rule below the header, and navy table heads (`#1b2a6b`).

The design prioritizes dense scannable tables, explicit workflow words, and fast single-click decisions without decorative chrome. Unconverted modules inherit the new palette and Archivo typography through compatibility token aliases in `src/app/globals.css`.

## Brand mark

- The logo in `src/components/brand/AccustandardLogo.tsx` is a clean vector copy of the client's real mark (blue wordmark, red `℞`, and red underline), used by explicit decision of the user.
- Place the logo only on white (`#ffffff`). Keep the wordmark, `℞`, and red rule together. Do not recolor, outline, rotate, stretch, shadow, or animate it.
- Minimum display width is 150px for the full logo and 24px for the `℞` symbol (`src/app/icon.svg`, centered on a white rounded 64×64 tile).
- Never include the company's real tax number, phone number, email, or street address.

## Color palette

Every text-and-background pair clears WCAG 2.2 AA contrast (4.5:1 or higher). `brand-red` (`#e51d24`) appears only in the logo and the lower header rule, never as body text or error text. Color never carries status alone; every state is written in plain words.

| Token | Hex | Role |
| :--- | :--- | :--- |
| `brand-blue` | `#2f4199` | Primary buttons, links, record numbers, focus ring, upper header rule |
| `brand-navy` | `#1b2a6b` | Table heads, page titles, section titles, current navigation item, table frame |
| `brand-red` | `#e51d24` | Logo and lower header rule only |
| `ink` | `#151a2d` | Body text and values |
| `ink-muted` | `#535b75` | Labels, helper text, inactive states |
| `canvas` | `#ffffff` | Main page ground |
| `canvas-tint` | `#f3f5fb` | Side menu background and quiet fills |
| `selected` | `#e7ebf9` | Open or selected table rows and inline detail panels |
| `line` | `#d9deee` | Table row lines and dividers |
| `line-control` | `#7c86a5` | Borders for inputs, selects, and secondary buttons |
| `problem` / `problem-tint` | `#9f1219` / `#fdecec` | Errors, rejected states, overdue items, destructive buttons |
| `waiting` / `waiting-tint` | `#7a4b00` / `#fff3d6` | Items waiting on an action or decision |
| `done` / `done-tint` | `#17603a` / `#e6f4ec` | Approved, matched, and paid states |

Compatibility aliases in `src/app/globals.css` map earlier semantic token names to this palette until the remaining modules convert.

## Typography

One font family handles the entire interface: **Archivo** (variable `wght` 100–900, `wdth` 62–125, SIL Open Font License 1.1), subset to Basic Latin, Latin-1, general punctuation, arrows, and the Philippine peso sign (`₱`, `U+20B1`). It is vendored in `src/app/fonts/Archivo-Variable.woff2` with `Archivo-OFL.txt` and `Archivo-Variable.woff2.provenance.md`, and loaded through `next/font/local`. Both `--font-sans` and `--font-mono` point to Archivo; builds and runtime make zero requests to Google Fonts.

| Role | Size / line height | Weight | Width | Color |
| :--- | :--- | :--- | :--- | :--- |
| Page title (`h1`) | 28 / 32px (24 / 28px on phones) | 700 | 88% | `brand-navy` |
| Section title (`h2`) | 18 / 24px | 700 | 88% | `brand-navy` |
| Body and forms | 16 / 24px | 400 | 100% | `ink` |
| Table cell, menu, button | 14 / 20px (15px in phone cards) | 400 to 600 | 100% | `ink` |
| Table head, label, helper text | 13 / 18px | 600 or 400 | 100% | by surface |

- Minimum font size anywhere in the UI is 12px.
- Amounts, quantities, counts, and dates use `font-variant-numeric: tabular-nums`.
- Use sentence case everywhere. Do not use uppercase labels, wide letter spacing, or monospace fonts for document codes.

## Layout and shell

- **Header:** Sticky white bar closed by the letterhead double rule (3px `brand-blue`, 2px gap, 3px `brand-red`). Holds the logo, command search trigger, `More tools` menu, role selector, and plain-text connection state (`live data` or `offline, not saved`). Below 640px the menu button is hidden because **More** in the bottom bar opens the same menu. A full-width warning notice renders only while offline, paired with a polite live region for connection transitions.
- **Side menu (≥ 1024px):** Sticky 216px left rail on `canvas-tint` using `<nav>`, grouped lists, and `<a href="?view=...">` links with `aria-current="page"`. Zero counts and empty groups are hidden; non-zero counts carry spoken labels.
- **Mobile navigation (< 1024px):** Drawer dialog and flat bottom bar (Dashboard, Stock, Scan, Quotes or Statements, More) with 12px labels and a 3px `brand-blue` top indicator on the active item. No viewport width shows both or neither.
- **Main workspace:** 32px horizontal padding on desktop and 16px on phones. `scroll-padding-top` accounts for the sticky header height so focused elements are never obscured.
- **URL routing:** Driven by `?view=...` through `useSearchParams` (inside a `<Suspense>` boundary) and the native History API (`pushState` / `replaceState`), preserving Back, Forward, reload, and role fallback.

## Shape, space, and controls

- Corners: 3px on buttons, inputs, selects, menus, and dialogs; 0px on table frames and mobile record cards.
- Shadows: none on cards, tables, or controls; subtle shadow only under open menus and dialogs. No gradients.
- Table density: 36px navy header row and 46px body rows on desktop. Below 1024px, redesigned screens switch to navy-headed cards (two columns from 768px). From 1024px to 1439px, tables drop their least urgent columns and show those values in the detail row, and long text wraps. Nothing scrolls horizontally from 320px up.
- Control size: 36px minimum height with a mouse (`pointer: fine`) and 44px minimum height on touch devices (`@media (pointer: coarse)`).
- Focus: 2px `brand-blue` outline with a 2px offset. On navy or blue fills, add a 2px white inner ring so focus stays clear on dark backgrounds.

## Workflow copy and components

- Shared pure functions in `src/lib/workflow.ts` provide consistent status labels, next steps, responsible roles, UTC dates (`Aug 10, 2026`, or `Not recorded` when empty or pre-1900), and two-decimal peso amounts (`₱495,000.00`).
- Buttons name the exact action (`Approve PO`, `Approve request`, `Approve quotation`, `Match invoice`, `Receive goods`).
- Approval happens in one click from an expanded detail row, never from a status label. Rejection asks for confirmation in an `AccessibleModal` (`role="alertdialog"`) without a reason field. Admin sees no Reject button because the server refuses it. After a decision, no other record opens, and approve and reject clicks are ignored for 600ms.
- Sortable table headers follow the WAI-ARIA APG sortable table pattern: a button inside `<th>`, `aria-sort` on the active column only, and a direction arrow only there.
- Print templates for quotations and statements of account keep their controlled wording and structure while adopting the vector logo, Archivo font, and letterhead colors.
