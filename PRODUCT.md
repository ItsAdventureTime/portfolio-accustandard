# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are the staff roles simulated in the demo:

- System Administrator (`Admin`)
- Teodoro Manansala (`Board Chairman`)
- Corazon Abelarde (`General Manager`)
- Katrina Evangelista, RMT (`Product Marketing Manager`)
- Liezl Dimaculangan (`Senior Bookkeeper`) and Jocelyn Pangan (`Accounting Officer`)
- Noel Catacutan (`Purchasing Officer`)
- Danilo Batungbakal (`Warehouse Supervisor`)
- Paolo Peñaflor (`Senior Sales Officer`) and Rodel Macaraeg (`Account Executive`)

They work in a medical and diagnostic supply operation in the Philippines. Each role opens the dashboard to review the work its permissions allow: checking inventory, preparing quotations and RFQs, moving approvals through the COSO stages, recording receiving, matching vendor invoices, reconciling statements of account, releasing non-PO payments, or reviewing the audit trail. Secondary users are portfolio reviewers evaluating the demo's control design and workflow fidelity.

## Product Purpose

AccuStandard Medical ERP & Supply Chain Dashboard is a portfolio demo of a control-first medical supply chain and finance workspace. It brings quotations, RFQs, inventory, purchasing, receiving, vendor invoices, statements of account, requests for payment, audit records, and a QuickBooks Online export queue into one role-aware interface. Success means a viewer can trace a transaction through its maker-checker controls and see what the demo records in PostgreSQL, what the server API validates, and where the demo boundary ends.

## Positioning

The dashboard embeds segregation of duties and COSO approval stages directly in everyday transaction work. A maker cannot approve their own quotation, purchase order, or payment request. Approval stages follow the document type: purchase orders and RFPs move through reviewer and General Manager stages with rule-triggered Board Chairman approval; sales quotations end at General Manager approval and require separate client acceptance evidence before fulfillment. Inventory classes, three-way match checks, and audit entries expose control state in plain view. The role simulation is labeled as demo behavior, not claimed as production security.

## Operating Context

Staff use desktop and mobile browsers in warehouse, sales, purchasing, and finance workflows. Documents are reviewed in modal inspectors and print-ready templates for quotations and statements of account. Approvals, inventory, receiving, quotations, client acceptance, ROI calculations, vendor invoices and three-way match, SOA rows, RFPs, audit events, demo reset, and the QBO queue are backed by the Go API and PostgreSQL 19 when connected; the same fictional records appear only when the API is offline, with a note that changes stay in the browser until reload. Visitors share the records on the server. They reset an hour after the last change, or sooner when a visitor resets them. The product is evaluated as a portfolio piece on the public demo target `https://accustandard.delegateops.business`. All people, clients, suppliers, banks, document numbers, amounts, and addresses are synthetic.

## Capabilities and Constraints

- Seven permission-filtered modules: Executive Overview, Inventory, Sales (RFQ, quotations, ROI), SOA, Purchasing (POs, receiving, vendor invoices, three-way match), RFP (non-PO payment requests), and User & Audit Logs.
- Shared actions include role switching for the demo simulation, search across documents, products, and clients, barcode scanner and barcode list, exports, print previews, a check for opening stock files, the QuickBooks export list, notifications, and API connectivity status.
- The API accepts a valid `X-Demo-Role` only while `APP_ENV=demo`; there is no real login or server-side session. UI permission filtering is not a security boundary.
- The QBO queue is a demo stub, not a live QuickBooks Online connection. Local preview fallback applies only when the API is offline.
- Stack constraints: Next.js 16 static export, React 19, Tailwind CSS v4 CSS-first tokens, Radix primitives, a static site on Cloudflare Workers, a Go server for `/api/v1`, and a two-container OrbStack Compose contract with PostgreSQL 19. Fonts are local and vendored; there are no Google Fonts requests.
- Location and privacy constraints: keep `Philippines`; remove cities, provinces, streets, buildings, ZIP codes, real PII, real client names, real amounts, and real company identifiers (no tax number, phone number, email, or address). No raster logo or JPEG photos. The PNG files in `docs/images/` are screenshots of the app with fictional data.

## Brand Commitments

- Product name: AccuStandard Medical ERP & Supply Chain Dashboard. Display entity on documents: AccuStandard Medical & Diagnostic Supply Corp. (Portfolio Demo).
- Portfolio attribution: DelegateOps.
- Voice: follow `docs/STYLE_GUIDE.md` in English (US): professional, conversational, calm, specific, active voice, sentence case for new UI labels and headings, no hype or vague claims.
- The inline vector AccuStandard mark is a clean vector copy of the client's real logo, included by explicit decision of the user. The visual system keeps all identity assets local and adds no raster photography or unlicensed fonts.
- Synthetic data is labeled as a portfolio demo wherever a viewer could mistake it for production records.

## Evidence on Hand

- `README.md`, `docs/ARCHITECTURE.md`, `DESIGN.md`, and `docs/STYLE_GUIDE.md`: architecture, visual system, and voice guides.
- `backend/migrations/`: canonical synthetic seed data and schema scripts.
- `src/lib/demoData.ts`, `src/lib/useWorkspace.ts`, `src/lib/api.ts`, `src/lib/permissions.ts`: fictional records, data loading and saving, API client, and role permission model.
- `src/components/modals/DocumentPrintModal.tsx`: A4 print preview shell for quotation and statement of account templates.
- No real customer testimonials, press, production benchmarks, marketing photography, or real transaction records exist. Do not fabricate them.

## Product Principles

1. Make control evidence visible: show who made a record, which approval stage it is in, and what the reader can do next.
2. Never let presentation outrun truth: mark demo previews, offline state, and role simulation plainly.
3. Respect the role and the task: each screen leads with the work and decisions available to the active role.
4. Keep audit-sensitive values stable: approvals, totals, document numbers, tables, and audit entries stay exact and easy to scan.
5. Keep the demo portable and local: static export, local assets and fonts, and no external runtime dependencies.

## Accessibility & Inclusion

- WCAG 2.2 is the conformance target for new UI work.
- Keep a 16px screen body baseline, reflow at 200% without clipping or lost function, visible `:focus-visible` rings, keyboard-operable dialogs and menus with focus containment and restoration, and minimum control targets of 36px with a mouse and 44px on touch devices.
- Status is communicated with text and structure as well as color. Motion respects `prefers-reduced-motion` and never hides required information.
- Tables use captions, `scope="col"` headers, responsive containment, and tabular numeric formatting.
