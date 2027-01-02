# AccuStandard Medical ERP & Supply Chain Dashboard

AccuStandard is a portfolio demo of an ERP for a medical and diagnostic supply company in the Philippines. Staff use it to quote, buy, receive, invoice, and pay. Every document passes through the approval steps that keep one person from doing all of it alone.

**[Open the live demo](https://accustandard.delegateops.business)** · [Architecture](docs/ARCHITECTURE.md) · [Design system](DESIGN.md) · [Deployment](docs/DEPLOYMENT_GUIDE.md)

The website deploys from `main`. The API behind it is updated by hand, so it can be older than the code.

![Dashboard of the General Manager with three documents waiting for a decision, the approval steps of each one, and a shelf of drawn products with their stock](docs/images/dashboard.png)

> [!IMPORTANT]
> This is a demo, not a production system. It has no login, and the role menu only simulates permissions. All people, clients, suppliers, document numbers, and amounts are fictional. Do not enter real data. [`SECURITY.md`](SECURITY.md) explains the limits.

## What it does

| Area | What staff can do |
| :--- | :--- |
| Dashboard | See which documents wait for their decision, open the details, and approve or reject |
| RFQs and quotations | Prepare a quotation, calculate ROI, submit it for approval, and record the client's acceptance |
| Inventory | See every product on a shelf, check lots and expiry dates, add stock, and scan barcodes |
| Purchase orders and receiving | Create orders, record deliveries, and match vendor invoices |
| Statements | Track open invoices, apply checks, and print a statement of account |
| Payment requests | Request, approve, and release payments that have no purchase order |
| Users and audit log | Review recorded actions |

The approval rules follow COSO ideas about separating duties:

- Nobody can approve a document they prepared.
- Purchase orders go through an accounting review and the General Manager. Payment requests go to the General Manager. Amounts at or above a configured limit also need the Board Chairman.
- A quotation needs the General Manager's approval, and then the client's signed acceptance, before goods can go out.
- Receiving locks the order and refuses more than was ordered.
- A vendor invoice must match the order and the received quantity to within one centavo.

The deployment files leave the Board limits empty. New purchase orders and payment requests on the server therefore end with the General Manager until you [set an amount](docs/DEPLOYMENT_GUIDE.md#compose-configuration-reference).

| Purchase orders | On a phone |
| :---: | :---: |
| <img src="docs/images/purchase-orders.png" alt="Purchase orders with a drawing of each product and one order opened to show its approval steps" width="640"> | <img src="docs/images/dashboard-phone.png" alt="The same approvals on a phone, with the steps, Reject, and Approve" width="220"> |

## Technology

| Part | Built with |
| :--- | :--- |
| Frontend | Next.js 16 static export, React 19, TypeScript, Tailwind CSS v4, Radix UI |
| Backend | Go with `chi` and GORM; one binary serves the API and keeps a fallback copy of the site |
| Database | PostgreSQL 19 |
| Runtime | Cloudflare Workers for the site. Two Alpine containers with Docker Compose on OrbStack for the API and database, published through Cloudflare Tunnel |

The browser, the API, and the static files share one address. If the API cannot be reached, the app shows the same fictional records and says that changes stay in the browser until you reload.

## Run it locally

### Frontend with sample data

You need Node.js 22 or later.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. No server or database is needed for this view, and nothing you change is saved.

### Full stack on macOS

You need [OrbStack](https://orbstack.dev). This script builds the image, creates the database password if it is missing, starts both containers, and checks that they respond:

```bash
scripts/launch-orbstack-demo.sh
```

Then open `https://accustandard-portfolio-app.orb.local`. The [deployment guide](docs/DEPLOYMENT_GUIDE.md) has the manual steps, the Cloudflare Tunnel setup, and help with common errors.

## Changes and resets

You can change anything in the demo. Changes are saved on the server, and every visitor sees them, so enter made-up details only. The sample data resets by itself an hour after the last change. Any role can reset it sooner with **Reset sample data** under **More tools**.

## Demo roles

Choose a role at the top right of the app. The menu, the actions, and the approval queue change with it.

| Role | Main tasks |
| :--- | :--- |
| Admin | Full access |
| Board Chairman | Approves amounts above the Board limit |
| General Manager | Approves quotations, purchase orders, and payment requests |
| Bookkeeper | Reviews purchase orders, matches vendor invoices, and keeps statements |
| Warehouse | Receives goods and adds stock |
| Marketing | Reviews quotations and calculates ROI |
| Sales | Prepares and submits quotations |

## Repository layout

```text
src/app/          Page, global styles, and the local Archivo font
src/components/   Screens, dialogs, navigation, and printed documents
src/lib/          Sample data, API client, permissions, and workflow wording
backend/          Go server, handlers, models, and SQL startup scripts
deploy/demo/      Dockerfile and Compose file
public/           Headers and crawler rules for the site on Cloudflare Workers
scripts/          Seed generator, deployment check, and OrbStack launcher
docs/             Guides and screenshots
```

## Checks

```bash
npm run lint && npx tsc --noEmit && npm run seed:check && npm run build
cd backend && go vet ./... && go test ./...
```

The app has not been tested yet in Safari or Firefox, with a screen reader, or on a real phone.

## Documentation

| Guide | Contents |
| :--- | :--- |
| [Architecture](docs/ARCHITECTURE.md) | Frontend, server, database startup, API routes, and control rules |
| [Deployment guide](docs/DEPLOYMENT_GUIDE.md) | OrbStack, Cloudflare Tunnel, resets, and troubleshooting |
| [Product](PRODUCT.md) | Users, purpose, and limits of the demo |
| [Design system](DESIGN.md) | Colors, type, components, and motion |
| [UI and accessibility guide](docs/UI_UX_ACCESSIBILITY_GUIDE.md) | Interaction rules and the WCAG 2.2 checklist |
| [Writing style](docs/STYLE_GUIDE.md) | Wording for the app and the documents |
| [Database scripts](backend/migrations/README.md) | Startup order, seed data, and the demo reset |
| [Contributing](CONTRIBUTING.md) | Standards, checks, commits, and publishing |
| [Security](SECURITY.md) | Demo limits, secrets, and how to report a problem |

## License

Copyright © 2026 AccuStandard Medical & Diagnostic Supply Corp. and DelegateOps Business Support Services. All rights reserved. You may read the code, but there is no license to reuse it. The Archivo font keeps its own [SIL Open Font License](src/app/fonts/Archivo-OFL.txt).
