---
name: AccuStandard Medical ERP & Supply Chain Dashboard
description: Supply shelf design system for daily medical supply chain and finance operations.
colors:
  brand-blue: "#2f4199"
  brand-navy: "#1b2a6b"
  brand-red: "#e51d24"
  ink: "#151a2d"
  ink-muted: "#535b75"
  ground: "#f1f4fc"
  canvas: "#ffffff"
  canvas-tint: "#f3f5fb"
  selected: "#e7ebf9"
  head: "#dfe6fa"
  rail-muted: "#c9d3f5"
  track: "#c3cbe4"
  line: "#d9deee"
  line-control: "#7c86a5"
  problem: "#9f1219"
  problem-hover: "#7f0e14"
  problem-tint: "#fdecec"
  waiting: "#7a4b00"
  waiting-tint: "#fff3d6"
  done: "#17603a"
  done-tint: "#e6f4ec"
  product-gold: "#e3a008"
  product-lavender: "#9a7fd1"
  product-light-blue: "#5aa9dd"
  product-teal: "#149a90"
  product-rose: "#c8324a"
  product-green: "#5f9e3f"
typography:
  page-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 750
    fontStretch: "92%"
    lineHeight: "2.5rem"
  page-title-phone:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 750
    fontStretch: "92%"
    lineHeight: "2rem"
  section-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    fontStretch: "92%"
    lineHeight: "1.75rem"
  total:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: "1.625rem"
  amount:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: "1.5rem"
  record-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: "1.5rem"
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.5rem"
  tab:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: "1.375rem"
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
  paper:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "1.5"
  paper-dense:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: "1.5"
rounded:
  small: "6px"
  control: "8px"
  panel: "14px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
motion:
  enter: "200ms"
  exit: "140ms"
  control: "180ms"
  controlExit: "120ms"
  feedback: "150ms"
  press: "100ms"
  easing: "cubic-bezier(0.16, 1, 0.3, 1)"
  easingControl: "cubic-bezier(0.4, 0, 0.2, 1)"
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
  side-menu:
    backgroundColor: "{colors.brand-blue}"
    textColor: "#ffffff"
    width: "240px"
  side-menu-current:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.brand-navy}"
    rounded: "{rounded.control}"
  panel:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.panel}"
  table-header:
    backgroundColor: "{colors.head}"
    textColor: "{colors.brand-navy}"
    height: "40px"
  table-row:
    backgroundColor: "{colors.canvas}"
    borderBottomColor: "{colors.line}"
    height: "54px"
  table-row-selected:
    backgroundColor: "{colors.selected}"
---

# Design system: AccuStandard Medical ERP & Supply Chain Dashboard

## Overview

**Visual direction: "Supply shelf"**

AccuStandard is designed for daily staff who approve purchase orders, receive stock, match vendor invoices, and release payments. The company sells things that stand on shelves, so the system shows them: each product has its own drawing, and the drawings stand on one navy shelf. The same drawing appears next to every order, quotation, and stock lot, so staff can find a row by its picture as well as its number.

The room around the shelf is cool white (`#f1f4fc`), with a solid blue side menu and white panels. Panels have no border and no shadow. Tables stay dense, statuses stay in words, and a decision still takes one click from an open record.

Printed documents are the exception. Quotations and statements keep the company letterhead with its blue and red double rule.

## Brand mark

- The logo in `src/components/brand/AccustandardLogo.tsx` is a clean vector copy of the client's real mark (blue wordmark, red `℞`, and red underline), used by explicit decision of the user.
- Place the logo only on white (`#ffffff`). Keep the wordmark, `℞`, and red rule together. Do not recolor, outline, rotate, stretch, shadow, or animate it.
- Minimum display width is 150px for the full logo and 24px for the `℞` symbol (`src/app/icon.svg`, centered on a white rounded 64×64 tile).
- Never include the company's real tax number, phone number, email, or street address.

## Color palette

Every text-and-background pair clears WCAG 2.2 AA contrast (4.5:1 or higher). `brand-red` (`#e51d24`) appears only in the logo and the line under it, never as body text or error text. Color never carries status alone; every state is written in plain words.

| Token | Hex | Role |
| :--- | :--- | :--- |
| `brand-blue` | `#2f4199` | Side menu, primary buttons, links, record numbers, focus ring, the current approval step |
| `brand-navy` | `#1b2a6b` | Page and section titles, table head text, the shelf, outlines of the drawings |
| `brand-red` | `#e51d24` | Logo and the 4px line under it only |
| `ink` | `#151a2d` | Body text and values |
| `ink-muted` | `#535b75` | Labels, helper text, inactive states |
| `ground` | `#f1f4fc` | Page background |
| `canvas` | `#ffffff` | Panels, tables, fields, dialogs, and the place behind the logo |
| `canvas-tint` | `#f3f5fb` | Quiet fills inside panels |
| `selected` | `#e7ebf9` | Open or selected table rows and inline detail panels |
| `head` | `#dfe6fa` | Table heads |
| `rail-muted` | `#c9d3f5` | Group names in the side menu |
| `track` | `#c3cbe4` | Approval steps that are still open |
| `line` | `#d9deee` | Table row lines and dividers |
| `line-control` | `#7c86a5` | Borders for inputs, selects, and secondary buttons |
| `problem` / `problem-tint` | `#9f1219` / `#fdecec` | Errors, rejected states, overdue items, destructive buttons |
| `waiting` / `waiting-tint` | `#7a4b00` / `#fff3d6` | Items waiting on an action or decision |
| `done` / `done-tint` | `#17603a` / `#e6f4ec` | Approved, matched, and paid states |

`problem-hover` (`#7f0e14`) is the hover state of destructive buttons and has no other use.

### Product colors

Laboratories already sort blood tubes by the color of the cap, so the drawings borrow that habit. Each test family keeps one color. The color is a memory aid only: the product name always stands beside the drawing, and no status depends on it.

| Family | Color | Hex |
| :--- | :--- | :--- |
| Chemistry | Gold | `#e3a008` |
| Hematology and EDTA tubes | Lavender | `#9a7fd1` |
| Coagulation | Light blue | `#5aa9dd` |
| Immunology and rapid tests | Teal | `#149a90` |
| Culture media | Rose | `#c8324a` |
| Urinalysis | Green | `#5f9e3f` |

Light blue and lavender follow the [CLSI order of draw](https://clsi.org/about/blog/order-of-blood-draw-tubes-and-additives/). The other four are a choice of this design, not a standard.

### Drawings

- `ProductDrawing` in `src/components/illustrations/` draws each product as inline SVG from flat shapes: navy outline, one family color, one darker side. Unknown products get a plain box. There are no photos and no stock art.
- Payment requests have no product, so they show a bill (`BillDrawing`).
- An empty list shows an empty shelf (`EmptyShelf`), and so does the page for an unknown address.
- All drawings are hidden from screen readers, because the name or number is always next to them.

## Typography

One font family handles the entire interface: **Archivo** (variable `wght` 100–900, `wdth` 62–125, SIL Open Font License 1.1), subset to Basic Latin, Latin-1, general punctuation, arrows, and the Philippine peso sign (`₱`, `U+20B1`). It is vendored in `src/app/fonts/Archivo-Variable.woff2` with `Archivo-OFL.txt` and `Archivo-Variable.woff2.provenance.md`, and loaded through `next/font/local`. Both `--font-sans` and `--font-mono` point to Archivo; builds and runtime make zero requests to Google Fonts.

| Role | Size / line height | Weight | Width | Color |
| :--- | :--- | :--- | :--- | :--- |
| Page title (`h1`) | 36 / 40px (28 / 32px on phones) | 750 | 92% | `brand-navy` |
| Section title (`h2`) | 22 / 28px | 700 | 92% | `brand-navy` |
| Body and forms | 16 / 24px | 400 | 100% | `ink` |
| Tab, phone card title | 15 / 22px | 600 | 100% | `ink` |
| Table cell, menu, button | 14 / 20px (15px in phone cards) | 400 to 600 | 100% | `ink` |
| Table head, label, helper text | 13 / 18px | 600 or 400 | 100% | by surface |

- Minimum font size anywhere in the UI is 12px. Printed A4 pages use 12px, and the nine-column statement table uses 11px.
- Amounts, quantities, counts, and dates use `font-variant-numeric: tabular-nums`.
- Use sentence case everywhere. Do not use uppercase labels, wide letter spacing, or monospace fonts for document codes.

## Layout and shell

- **Side menu (≥ 1024px):** Solid `brand-blue`, 240px wide, sticky. The logo stands on a white block at the top, closed by a 4px `brand-red` line. The current screen is a white field with navy text. It uses `<nav>`, grouped lists, and `<a href="?view=...">` links with `aria-current="page"`. Zero counts and empty groups are hidden; other counts carry spoken labels.
- **Page head:** From 1024px it has the color of the page and holds the search, the `More tools` menu, the role, and the connection state in words (`connecting`, `live data`, or `sample data`). Below 1024px it turns white, carries the logo, and ends with the red line. Below 640px the menu button is hidden because **More** in the bottom bar opens the same menu. A note explains sample data while the server is not connected, paired with a polite live region for connection changes.
- **Mobile navigation (< 1024px):** Menu dialog (a bottom sheet on phones, a left panel from 640px) in the same blue, and a white bottom bar (Dashboard, Stock, Scan, Quotes or Statements, More) with 12px labels. The active item has a tinted field behind its icon and bold text. No viewport width shows both menus or neither.
- **Main workspace:** 32px horizontal padding on desktop and 16px on phones. `scroll-padding` accounts for the sticky header, the sticky table head, and the bottom bar, so focused elements are never obscured.
- **URL routing:** Driven by `?view=...` through `useSearchParams` (inside a `<Suspense>` boundary) and the native History API (`pushState` / `replaceState`), preserving Back, Forward, reload, and role fallback. Tabs and filters are in the address too (`tab`, `status`, `stock`, `location`, `client`, `role`), so a reload keeps them. Links to one record add `q` with its number. Typed search text never enters the address, because it may hold a client name and server logs keep addresses.

## Shape, space, and controls

- Corners: 8px on buttons, inputs, selects, and menu items; 14px on panels, tables, cards, and dialogs.
- Shadows: only under open menus, messages, and dialogs. Panels separate from the page by color alone. No gradients.
- Table density: 40px tinted header row and 54px body rows on desktop. Below 1024px, tables switch to white cards (two columns from 768px) with the drawing, the number, and the status in the first line. Tables drop their least urgent columns at 1535, 1439, and 1279px and show those values in the detail row, and long text wraps. From 1024px, table heads stay in view below the header while the page scrolls. Nothing scrolls horizontally from 320px up.
- Control size: 36px minimum height with a mouse (`pointer: fine`) and 44px minimum height on touch devices and on every screen below 768px. Short links use `.lh-tap` to reach that size.
- Focus: 2px `brand-blue` outline with a 2px offset. On navy or blue fills, add a 2px white inner ring so focus stays clear on dark backgrounds.

## Workflow copy and components

- `ApprovalPath` shows every approval as a line with four stops: Prepared, Accounting (Marketing for quotations), General Manager, Board. A filled green stop is done, blue is the one that decides now, an open ring comes later, and a dashed ring is not needed. Each stop also says so in words. In narrow places the line runs downward.
- `ApprovalList` on the Dashboard gives each waiting document one row with its drawing, path, and amount. **Review** opens the facts and the decision buttons.
- `StockShelf` adds up all lots of a product and leaves out reserved and expired stock. Products that need attention come first: expired or expiring within 30 days, then low stock, then later expiry dates. Each product opens its lots.
- Shared pure functions in `src/lib/workflow.ts` provide consistent status labels, next steps, responsible roles, UTC dates (`Aug 10, 2026`, or `Not recorded` when empty or pre-1900), and two-decimal peso amounts (`₱495,000.00`).
- Buttons name the exact action (`Approve PO`, `Approve request`, `Approve quotation`, `Match invoice`, `Receive goods`).
- Approval happens in one click from an open detail row, never from a status label. Rejection and removal ask first in `ConfirmDialog` (`role="alertdialog"`). Admin sees no Reject button because the server refuses it. After a decision on the Dashboard or Purchase orders, no other record opens, and approve and reject clicks are ignored for 600ms.
- `RecordTable` draws every record list, from approvals to the audit log: one open row, sortable heads, a detail panel with facts and actions, and cards on small screens. The next step comes right before the status. Cards show the facts that help to pick a record, and **More details** opens the rest. Rows and cards start with the drawing of the product.
- Lists open on the first record this person can act on, or on none. A single search result always opens.
- The Dashboard title says how many documents wait for this person. Every document number and count on it links to that record or filtered list, not only to its screen.
- `DialogFrame` is the only dialog. It holds the title, one scrolling body, and a fixed footer. `StepForm` adds numbered steps, checks each step before it continues, and ends with a summary before anything is saved.
- Forms keep a visible label above every field. Optional fields say so; required fields carry no mark. Errors appear in one message above the fields and disappear on the next change.
- Sortable table headers follow the WAI-ARIA APG sortable table pattern: a button inside `<th>`, `aria-sort` on the active column only, and a direction arrow only there.
- Print templates for quotations and statements of account keep their controlled wording and structure while adopting the vector logo, Archivo font, and letterhead colors.

## Motion

Motion shows what changed and nothing else. There is no page-load animation, no scroll effect, and no decoration. Only `opacity` and `transform` animate, in CSS, without an animation library.

| Event | Motion | Time |
| :--- | :--- | :--- |
| Dialog opens | Panel rises 8px while the page dims | 200ms |
| Dialog closes | Dialog fades, panel drops 4px | 140ms |
| Phone and tablet menu opens | Slides in from the left at 640px and up, from the bottom on phones | 200ms |
| `More tools` opens or closes | Settles by 4px and fades | 180ms in, 120ms out |
| Message appears | Drops in from the top | 200ms |
| Record opens | Detail panel, or the extra facts on a phone card, fades in and settles by 4px, arrow turns | 180 to 200ms |
| Screen or form step changes | Fade | 160 to 180ms |
| Tab changes | The blue line slides to the chosen tab and takes its width | 180ms |
| A save changes one or two records | Their background starts green and fades | 1200ms |
| Hover, focus | Color only. A product on the shelf also rises 5px | 150ms |
| Press | Button shrinks to 97% | 100ms |

- Exits are faster than entrances. Arrivals use `--ease-snappy`. Exits and changes to something already on the page use `--ease-control`.
- `More tools` and the tab line use CSS transitions, so a second click turns them around halfway. View transitions are left out because they cannot be interrupted that way.
- A reload of all records marks nothing green. The mark is for the record a person just saved.
- The first screen, the first open record, and the first step of a form appear at once. They animate only after the user moves (`data-moved="true"`).
- With `prefers-reduced-motion: reduce`, nothing moves. The short fades stay, so a change is still visible.

## Demo data

`src/lib/demoData.ts` is the single source of the fictional records. `npm run seed:sql` writes both SQL seed files from it, and `npm run seed:check` fails when they differ. Names, amounts, and documents are invented. Products keep catalog-style codes (`ACC-…`), and locations stop at `Philippines`.
