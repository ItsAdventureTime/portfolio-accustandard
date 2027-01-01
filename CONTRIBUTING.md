# Contributing to the AccuStandard Portfolio Demo

Read [`IMPLEMENTATION_STATUS.md`](IMPLEMENTATION_STATUS.md) first. It records what the demo actually implements and what validation ran. UI-only state and seeded statuses are not evidence of server persistence.

This guide covers development standards, documentation synchronization, validation, and GitHub publication for the **AccuStandard Medical ERP & Supply Chain Dashboard**. Follow [`PROJECT_UPDATE_STANDARD.md`](PROJECT_UPDATE_STANDARD.md) after every project update.

## Documentation synchronization

Update every affected active document when code, UI components, dependencies, build scripts, deployment, or design changes. The active documents are `README.md`, `ARCHITECTURE.md`, `DEPLOYMENT_GUIDE.md`, `IMPLEMENTATION_STATUS.md`, `UI_UX_ACCESSIBILITY_GUIDE.md`, `SECURITY.md`, `PROJECT_UPDATE_STANDARD.md`, `GITHUB_HTTPS_WORKFLOW.md`, `DESIGN.md`, `PRODUCT.md`, and `backend/migrations/README.md`. Do not copy outdated instructions into quarantined folders or historical notes.

## Development standards

- Write in US English with active voice, specific verbs, and sentence case for new UI labels, buttons, headings, and helper text. Follow [`STYLE_GUIDE.md`](STYLE_GUIDE.md).
- Preserve the single-source API state model, role-specific queues, no-self-approval rule, Sales Quote GM-only approval, client acceptance evidence gate, and atomic goods receipt quantity checks.
- Keep the demo dataset synthetic and limited to the Philippines. Do not add cities, provinces, streets, ZIP codes, real names, real contacts, real document IDs, or real amounts.
- Keep the Go API as the runtime store. Browser `localStorage` holds only the demo reset timestamp, never business transactions.
- Keep all fonts local. The app uses a vendored Archivo variable font through `next/font/local`, with no Google Fonts requests.
- Use Tailwind CSS v4 CSS-first tokens in `src/app/globals.css`. Do not add a legacy v3 tailwind config.
- Use `DialogFrame` and `StepForm` for dialogs, `ConfirmDialog` for decisions that cannot be undone, and `RecordTable` for record lists. Edit demo records only in `src/lib/demoData.ts`, then run `npm run seed:sql`.
- Use the control sizes from `DESIGN.md` and keep minimum targets of 36px with a mouse and 44px on touch devices.

## Validation

Run lint, typechecking, static export, Go checks, and the deployment contract check before committing:

```bash
npm run lint && npx tsc --noEmit && npm run build
cd backend && go vet ./... && go test ./...
bash scripts/check-demo-deployment-contract.sh
```

The production build uses `next build --webpack`, the verified static export path. Next.js 16 uses Turbopack by default, so keep the Webpack opt-out unless a build check proves the default path works.

Record the exact checks and results in `IMPLEMENTATION_STATUS.md`. For a documentation-only change, say so and do not imply that a build or runtime check ran.

## Demo deployment

The demo runs as two containers through macOS OrbStack Compose (`name: accustandard-portfolio`):

- `accustandard-portfolio_db`: `docker.io/library/postgres:18-alpine`, named volume `postgres_data` at `/var/lib/postgresql`, internal `accustandard-internal`.
- `accustandard-portfolio_app`: locally built `accustandard-portfolio-app:latest` (`pull_policy: never`), unified Go server serving the Next.js export and `/api/v1` on internal port `8080`, joined to `cloudflared-network` with alias `accustandard-portfolio-app` and OrbStack `.orb.local` labels. No service publishes a host port.

Follow [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) for manual `docker compose` launch steps, `scripts/launch-orbstack-demo.sh`, Cloudflare Tunnel routing, probes, resets, and troubleshooting.

## GitHub workflow

Use local `main` for project commits and publish only to remote `refs/heads/main`.

```bash
gh auth status --active --hostname github.com
gh config set git_protocol https --host github.com
gh auth setup-git --hostname github.com
git remote set-url origin https://github.com/ItsAdventureTime/portfolio-accustandard.git
git remote get-url origin
```

Follow [`GITHUB_HTTPS_WORKFLOW.md`](GITHUB_HTTPS_WORKFLOW.md). Publish remote Git objects and the `main` ref through authenticated `gh api` calls over HTTPS. Local staging and commits use local Git. Do not use SSH remotes, SSH keys, passkeys, or direct `git push`. Use Conventional Commits with `feat`, `fix`, `style`, `docs`, `refactor`, or `chore` prefixes.
