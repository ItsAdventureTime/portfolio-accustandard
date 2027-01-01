---
name: AccuStandard Medical ERP & Supply Chain Dashboard
description: Audit working-paper binder design system for control-first medical supply chain and finance work.
colors:
  paper: "#fbfbf7"
  paper-2: "#f4f3ed"
  paper-3: "#eae8df"
  rule: "#d3cfc2"
  rule-strong: "#8a8f86"
  ink: "#202622"
  ink-2: "#3b453f"
  ink-3: "#55605a"
  ink-4: "#5f6962"
  board: "#3f4b49"
  board-deep: "#2c3634"
  board-soft: "#586563"
  board-muted: "#c9d0cb"
  ledger: "#2f6b57"
  ledger-deep: "#1f4d3f"
  ledger-soft: "#e3ede7"
  ledger-rule: "#9bb8aa"
  oxblood: "#8a3a35"
  oxblood-deep: "#6e2c28"
  oxblood-soft: "#f4e3e0"
  oxblood-rule: "#d2a6a1"
typography:
  display:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Geist, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  mono:
    fontFamily: "Geist Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  xs: "1px"
  sm: "2px"
  md: "3px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  action-primary:
    backgroundColor: "{colors.ledger-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "44px"
  action-primary-hover:
    backgroundColor: "{colors.ledger}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
  action-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "44px"
  surface-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  header-board:
    backgroundColor: "{colors.board}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xs}"
    padding: "12px 16px"
  status-agreed:
    backgroundColor: "{colors.ledger-soft}"
    textColor: "{colors.ledger-deep}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  status-pending:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  status-attention:
    backgroundColor: "{colors.oxblood-soft}"
    textColor: "{colors.oxblood-deep}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
---

# Design System: AccuStandard Medical ERP & Supply Chain Dashboard

## Overview

**Creative North Star: "The Bound Audit Working Paper"**

AccuStandard is a working tool first. The interface looks like a senior auditor's bound working papers: a dark binder-board header holds index tabs, records sit on warm paper with one-pixel rules, and mono reference codes and tick-mark gutters expose the control state of each transaction. Nothing is skeuomorphic; there are no rings, paper textures, or drop shadows. The effect comes from restraint, alignment, and evidence.

The product keeps every workflow, amount, document ID, role, and demo disclaimer intact while replacing generic card styling with flat ruled audit surfaces. Navigation, tables, forms, dialogs, and notifications remain standard web controls so staff can scan a record, read its COSO stage, and take the permitted next action without guessing.

**Key Characteristics:**
- Flat ruled surfaces with 1px hairlines and 3px maximum corners.
- Binder-board header and index tabs against warm paper.
- Geist grotesk for UI and tabular figures, Geist Mono for codes, dates, and module tabs.
- Tick-mark gutter on approvals, audit entries, reconciliation, and control records.
- Status always readable from text and mark, never color alone.

## Colors

Warm paper and charcoal ink carry the interface, with ledger green for verified/primary actions and tab oxblood for attention and blocked states.

### Primary
- **Ledger green** (`#2f6b57`): verified marks, primary actions, active tabs, and agreed states. Use `#1f4d3f` (`ledger-deep`) for text and filled buttons to hold AA contrast on paper.
- **Ledger soft** (`#e3ede7`) with **ledger rule** (`#9bb8aa`): quiet success and verification fills.
- **Tab oxblood** (`#8a3a35`): blocked, overdue, rejected, and attention states. Use `#6e2c28` (`oxblood-deep`) for text on tinted fills.

### Neutral
- **Paper** (`#fbfbf7`), **paper-2** (`#f4f3ed`), **paper-3** (`#eae8df`): page ground, table headers, and quiet fills. Paper-2 and paper-3 are tints, not elevation.
- **Charcoal ink** (`#202622`): headings and primary copy. **Ink-2** (`#3b453f`), **ink-3** (`#55605a`), and **ink-4** (`#5f6962`) form the muted ramp; ink-4 still clears 4.5:1 on paper-2.
- **Binder board** (`#3f4b49`) with **board-deep** (`#2c3634`), **board-soft** (`#586563`), and **board-muted** (`#c9d0cb`): shell header, secondary board surfaces, focus-on-board rings, and inactive header tabs.
- **Rule** (`#d3cfc2`) and **rule-strong** (`#8a8f86`): table rules, dividers, and control borders.

**The Evidence Ink Rule.** Color may reinforce a state, but every status also carries a glyph or written label and structure: agreed `✓`, pending `○`, rejected `✕`, and not required as text.

## Typography

**Body Font:** Geist (variable 400-600, locally vendored with OFL 1.1). **Label-Mono Font:** Geist Mono (variable 400-600, locally vendored with OFL 1.1). Both load through `next/font/local` from `src/app/fonts/`; there are zero external font requests. Headings cap at 600 and non-heading emphasis stays at 500 so evidence is not shouted.

### Hierarchy
- **Display** (600, 2rem, 1.15 line-height, -0.015em): module titles only.
- **Title** (600, 1.25rem, 1.25 line-height): table section headings and hero headers.
- **Body** (400, 1rem, 1.55 line-height): workspace copy and form content.
- **Label** (500, 0.8125rem, 1.4 line-height): field labels, table controls, and compact metadata.
- **Mono** (500, 0.8125rem, 1.4 line-height): document numbers, currency columns, dates, reference margins, and index tabs. All mono numerals are tabular.

**The Quiet Heading Rule.** Headings stay at 600 or below, tracking never drops below -0.04em, and no eyebrow or kicker text sits above a heading.

## Layout

The shell is a single column capped at 1680px. The binder-board header is sticky and holds the brand plate, index-tab navigation, role switch, search, QBO queue, and tools menu. The workspace uses a 16/24/32px spacing rhythm with dense tables as the primary record format. Tables keep captions, `scope="col"` headers, tabular figures, and horizontal overflow containment; no mobile viewport pushes the page wider than itself.

Records use a compact reference margin for mono cross-reference codes rather than decorative labels. The mobile experience collapses the shell into a drawer and a fixed bottom navigation bar with 44px targets and safe-area padding. Modals center as flat ruled sheets and become bottom sheets on narrow viewports; print previews scroll inside the viewport rather than forcing page-level horizontal scroll.

## Elevation & Depth

There are no shadows. Depth comes from one-pixel rules, tinted fills, and a dark binder-board header against warm paper. All Tailwind shadow tokens resolve to `none`; the modal backdrop is the only overlay layer.

**Shadow Vocabulary**
- **None** (`box-shadow: none`): cards, modals, toasts, tables, and controls.
- **Inset focus rule** (`inset 0 1px 0 var(--color-ledger), inset 0 -1px 0 var(--color-ledger)`): active row focus on data tables.

**The Flat Rule.** Do not add drop shadows, blur, glass, or paper curl. If two surfaces need separation, add a hairline rule or change the paper tint.

## Shapes

Corners are tight and ruled: 1px for index tabs, 2px for status marks and the tick gutter, 3px for buttons, inputs, cards, modals, and print sheets. Circles are reserved for intentional control shapes: avatar, step counters, progress tracks, the mobile scanner action, and round dot indicators. Status badges and count chips use 2-3px corners so they read as index labels, not pills.

Borders are one pixel in rule or rule-strong. A 2px board rule marks document headers and record-sheet tops. Dashed borders are reserved for file drop zones.

## Components

**Buttons.** One primary filled ledger button per action group; supporting controls are quiet paper buttons with a rule-strong border. All actions are at least 44px tall with 3px corners and 160ms ease transitions. Hover shifts fill or border, focus adds a 2px ledger outline with 2px offset, disabled uses 55% opacity, and attention actions use oxblood.

**Tabs and Index Navigation.** Module navigation uses index-tab shapes on the binder-board header: 44px tall, 3px top corners, 1px rule, and a ledger underline on the active tab. Secondary view switches reuse the same bottom-rule treatment.

**Tables.** Dense ruled tables on paper with paper-2 headers, mono column labels, tabular numerals, and right-aligned amounts. Rows are separated by 1px rule; focus-within highlights the row with ledger inset lines. Tables always specify captions and column scopes.

**Status Ticks and Badges.** The signature tick component renders `✓` agreed, `○` pending, and `✕` rejected inside a 2px ruled gutter cell; not-required states use the visible text label. Badges pair a quiet tinted fill with a text label and keep their glyph or wording when color is removed.

**Forms and Inputs.** Inputs use paper or paper-2 fills, rule-strong borders, 3px corners, and explicit labels. Focus uses a 2px ledger outline; invalid controls turn oxblood on user invalid; disabled controls drop to 55% opacity. Errors appear inline with `role="alert"` and describe the failed rule.

**Modals.** Flat paper sheets with a 1px board border, 3px corners, and a 44px close control. Radix owns focus containment and restoration. On mobile they become bottom sheets with safe-area padding.

**Record Sheets and Reference Margin.** Approvals, audit streams, and evidence records use a 2px board top rule. A compact mono reference margin (right hairline, 11px mono labels) sits beside the record content for audit cross-references.

**Print Documents.** Quotation and SOA templates keep their controlled wording, IDs, columns, and totals. They invert to pure white with charcoal ink, board rules, and paper-2 header fills for ink economy, and hide action controls from print.

## Do's and Don'ts

### Do:
- **Do** keep text and background pairs at 4.5:1 or better, including ink-4 (`#5f6962`) on paper-2 (`#f4f3ed`).
- **Do** pair every state color with a glyph or written status label.
- **Do** keep 44px minimum targets on buttons, icon controls, close buttons, and navigation items.
- **Do** use Geist Mono with tabular numerals for codes, dates, currency, and table headers.
- **Do** preserve demo, offline, role-simulation, and document wording verbatim.
- **Do** keep print sheets on pure white with `#202622` ink and 1px rules.

### Don't:
- **Don't** use literal binder rings, paper textures, skeuomorphic shadows, or drop-shadow elevation.
- **Don't** use gradients, glass blur, or glow effects as decoration.
- **Don't** use emoji as icons; use Lucide icons or the deliberate typographic tick marks.
- **Don't** use corners larger than 3px on cards, buttons, inputs, modals, or status chips.
- **Don't** put kicker or eyebrow text above headings or track headings tighter than -0.04em.
- **Don't** rely on color alone for approval, match, aging, or sync state.
